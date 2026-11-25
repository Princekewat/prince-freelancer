import { NextResponse } from "next/server";
import { getMongoClient } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    const users = client
      .db(process.env.MONGODB_DB || "prince_portfolio")
      .collection("users");

    await users.createIndex({ email: 1 }, { unique: true });

    const result = await users.insertOne({
      email,
      createdAt: new Date(),
    });

    return NextResponse.json(
      { user: { id: result.insertedId.toString(), email } },
      { status: 201 },
    );
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
    }

    console.error("Failed to create user", error);
    return NextResponse.json(
      { error: "The user could not be created. Please try again later." },
      { status: 503 },
    );
  }
}
