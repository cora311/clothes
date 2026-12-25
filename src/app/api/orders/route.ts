import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, products, type OrderItem } from "@/db/schema";
import { SHIPPING_FLAT, FREE_SHIPPING_THRESHOLD } from "@/lib/format";

export const dynamic = "force-dynamic";

const orderSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .or(z.literal(""))
    .transform((v) => v || null),
  address: z.string().trim().min(4, "Enter a street address").max(200),
  city: z.string().trim().min(2, "Enter a city").max(100),
  region: z.string().trim().min(2, "Enter a state / region").max(100),
  zip: z.string().trim().min(3, "Enter a ZIP / postal code").max(20),
  country: z.string().trim().max(100).default("United States"),
  notes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal(""))
    .transform((v) => v || null),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(120),
        size: z.string().trim().min(1).max(10),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, "Your bag is empty")
    .max(50),
});

function makeOrderNumber(): string {
  return `SLK-${randomBytes(3).toString("hex").toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, error: first?.message ?? "Check the form and try again" },
      { status: 400 },
    );
  }

  const { items, ...customer } = parsed.data;

  // Price everything from the database — never trust the client.
  const slugs = [...new Set(items.map((i) => i.slug))];
  const dbProducts = await db.select().from(products).where(inArray(products.slug, slugs));
  const bySlug = new Map(dbProducts.map((p) => [p.slug, p]));

  const lineItems: OrderItem[] = [];
  let subtotalCents = 0;

  for (const item of items) {
    const product = bySlug.get(item.slug);
    if (!product) {
      return NextResponse.json(
        { ok: false, error: `“${item.slug}” is no longer available` },
        { status: 400 },
      );
    }
    if (!product.sizes.includes(item.size)) {
      return NextResponse.json(
        { ok: false, error: `Size ${item.size} isn't available for ${product.name}` },
        { status: 400 },
      );
    }
    if (product.stock < item.quantity) {
      return NextResponse.json(
        { ok: false, error: `Only ${product.stock} left of ${product.name}` },
        { status: 400 },
      );
    }
    subtotalCents += product.priceCents * item.quantity;
    lineItems.push({
      slug: product.slug,
      name: product.name,
      size: item.size,
      quantity: item.quantity,
      priceCents: product.priceCents,
      image: product.image,
    });
  }

  const shippingCents = subtotalCents >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const totalCents = subtotalCents + shippingCents;

  // Retry once on the astronomically unlikely order-number collision.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const orderNumber = makeOrderNumber();
      await db.insert(orders).values({
        orderNumber,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        region: customer.region,
        zip: customer.zip,
        country: customer.country,
        notes: customer.notes,
        subtotalCents,
        shippingCents,
        totalCents,
        items: lineItems,
        status: "paid",
      });
      return NextResponse.json({ ok: true, orderNumber, totalCents }, { status: 201 });
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === "23505" && attempt === 0) continue;
      console.error("Order insert failed:", err);
      return NextResponse.json(
        { ok: false, error: "Couldn't place your order. Please try again." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json(
    { ok: false, error: "Couldn't place your order. Please try again." },
    { status: 500 },
  );
}
