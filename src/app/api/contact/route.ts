import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getMongoClient } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { name, email, message } = body as Record<string, unknown>;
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

  try {
    const client = await getMongoClient();
    const database = client.db(process.env.MONGODB_DB || "prince_portfolio");
    await database.collection("contacts").insertOne({
      ...contact,
      status: "pending",
      createdAt: new Date(),
    });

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
    if (smtpConfigured) {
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
        console.error("Contact was saved, but email notification failed", error);
      }
    } else {
      console.warn("Contact was saved, but email notification is not configured");
    }

    return NextResponse.json({
      message: emailSent
        ? `Thanks, ${contact.name}! Your message has been received. I'll connect with you soon.`
        : `Thanks, ${contact.name}! Your message was saved, but email delivery could not be confirmed. I'll still see it in the admin inbox.`,
      emailSent,
    });
  } catch (error) {
    console.error("Failed to save contact message", error);
    return NextResponse.json(
      { error: "Your message could not be saved. Please try again later." },
      { status: 503 },
    );
  }
}