import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { getMongoClient } from "@/lib/mongodb";

export const runtime = "nodejs";

function isAuthorized(request: Request) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`))
    ?.slice(ADMIN_SESSION_COOKIE.length + 1);

  return isValidAdminSession(token);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Please sign in to view messages." }, { status: 401 });
  }

  try {
    const client = await getMongoClient();
    const database = client.db(process.env.MONGODB_DB || "prince_portfolio");
    const contacts = await database
      .collection("contacts")
      .find({}, { projection: { name: 1, email: 1, message: 1, createdAt: 1, status: 1 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({
      contacts: contacts.map(({ _id, ...contact }) => ({
        id: _id.toString(),
        ...contact,
        status: contact.status === "resolved" ? "resolved" : "pending",
        createdAt:
          contact.createdAt instanceof Date
            ? contact.createdAt.toISOString()
            : String(contact.createdAt),
      })),
    });
  } catch (error) {
    console.error("Failed to load admin contact messages", error);
    return NextResponse.json(
      { error: "Messages could not be loaded. Check the MongoDB connection." },
      { status: 503 },
    );
  }
}

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Please sign in to update messages." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return NextResponse.json({ error: "Invalid message update." }, { status: 400 });
  }

  const { id, status } = body as Record<string, unknown>;
  if (typeof id !== "string" || !ObjectId.isValid(id) || status !== "resolved") {
    return NextResponse.json({ error: "Invalid message update." }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    const database = client.db(process.env.MONGODB_DB || "prince_portfolio");
    const result = await database.collection("contacts").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: "resolved", resolvedAt: new Date() } },
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }

    return NextResponse.json({ status: "resolved" });
  } catch (error) {
    console.error("Failed to resolve contact message", error);
    return NextResponse.json(
      { error: "The message could not be updated. Please try again later." },
      { status: 503 },
    );
  }
}
