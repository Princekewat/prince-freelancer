import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getMongoClient } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { name, email, message, storeOnly } = body as Record<string, unknown>;
  const contact = {
    name: typeof name === "string" ? name.trim() : "",
    email: typeof email === "string" ? email.trim().toLowerCase() : "",
    message: typeof message === "string" ? message.trim() : "",
  };

  if (
    contact.name.length < 2 ||
    contact.name.length > 100 ||
    contact.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ||
    contact.message.length < 10 ||
    contact.message.length > 5000
  ) {
    return NextResponse.json(
      { error: "Enter a valid name, email, and message." },
      { status: 400 },
    );
  }

  let saved = false;
  try {
    const client = await getMongoClient();
    const database = client.db(process.env.MONGODB_DB || "prince_portfolio");
    await database.collection("contacts").insertOne({
      ...contact,
      status: "pending",
      createdAt: new Date(),
    });
    saved = true;
  } catch (error) {
    console.error("Failed to save contact message to MongoDB", error);
  }

  if (storeOnly === true) {
    if (!saved) {
      return NextResponse.json(
        { error: "Your message could not be saved to the admin inbox." },
        { status: 503 },
      );
    }

    return NextResponse.json({ saved: true });
  }

  const web3FormsKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim();
  const web3FormsConfigured =
    web3FormsKey !== undefined &&
    web3FormsKey.length > 0 &&
    !/^(your-|replace-|change.?me|example)|^<[^>]+>$/i.test(web3FormsKey);
  const SMTP_USER = process.env.EMAIL_USER || process.env.SMTP_USER;
  const SMTP_PASS = process.env.EMAIL_PASS || process.env.SMTP_PASS;
  const SMTP_HOST =
    process.env.SMTP_HOST || (SMTP_USER && SMTP_PASS ? "smtp.gmail.com" : undefined);
  const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
  const SMTP_FROM = process.env.SMTP_FROM || SMTP_USER;
  const CONTACT_EMAIL = process.env.CONTACT_EMAIL || "princerewa2002@gmail.com";
  const smtpValues = [SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM];
  const smtpConfigured =
    smtpValues.every((value) => value && value.trim()) &&
    !smtpValues.some((value) =>
      /^(your-|replace-|change.?me|example)|^<[^>]+>$/i.test(value!.trim()),
    ) &&
    Number.isInteger(SMTP_PORT) &&
    SMTP_PORT >= 1 &&
    SMTP_PORT <= 65535;

  let emailSent = false;
  if (web3FormsConfigured && web3FormsKey) {
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: web3FormsKey,
          name: contact.name,
          email: contact.email,
          message: contact.message,
          subject: `New portfolio inquiry from ${contact.name.replace(/[\r\n]/g, " ")}`,
          from_name: "Portfolio contact form",
        }),
      });
      const result: unknown = await response.json().catch(() => null);
      const accepted =
        result !== null &&
        typeof result === "object" &&
        "success" in result &&
        result.success === true;

      if (!response.ok || !accepted) {
        throw new Error("Web3Forms did not accept the message");
      }

      emailSent = true;
    } catch (error) {
      console.error("Web3Forms email notification failed", error);
    }
  } else if (smtpConfigured) {
    try {
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: SMTP_FROM,
        to: CONTACT_EMAIL,
        replyTo: contact.email,
        subject: `New portfolio inquiry from ${contact.name.replace(/[\r\n]/g, " ")}`,
        text: `Name: ${contact.name}\nEmail: ${contact.email}\n\n${contact.message}`,
      });
      emailSent = true;
    } catch (error) {
      console.error("SMTP email notification failed", error);
    }
  } else {
    console.warn("No email delivery provider is configured");
  }

  if (!saved && !emailSent) {
    return NextResponse.json(
      { error: "Your message could not be saved or sent. Please try again later." },
      { status: 503 },
    );
  }

  const responseMessage = emailSent
    ? saved
      ? `Thank you, ${contact.name}! Your message has been submitted successfully. We will reply within 24 hours.`
      : `Thank you, ${contact.name}! Your email was sent. We will reply within 24 hours.`
    : `Thank you, ${contact.name}! Your message was saved, but email delivery could not be confirmed. I'll still see it in the admin inbox.`;

  return NextResponse.json({ message: responseMessage, emailSent, saved });
}