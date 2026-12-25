import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";

export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "That email looks funny. Try again?" },
      { status: 400 },
    );
  }

  try {
    await db
      .insert(newsletterSubscribers)
      .values({ email: parsed.data.email })
      .onConflictDoNothing({ target: newsletterSubscribers.email });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("Newsletter signup failed:", err);
    return NextResponse.json(
      { ok: false, error: "Couldn't sign you up right now. Try again soon." },
      { status: 500 },
    );
  }
}
