import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Chat from "@/models/Chat";

export async function POST(req, { params }) {
  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));
    const chatId = (await params)?.chatId || body?.chatId;
    const text = (body?.text || "").trim();
    const { sentBy, fileUrl = null, fileType = null } = body;

    if (!text && !fileUrl)
      return NextResponse.json({ error: "Message text or file required" }, { status: 400 });

    const chat = await Chat.findById(chatId);
    if (!chat) return NextResponse.json({ error: "Chat not found" }, { status: 404 });

    const newMessage = {
      text,
      sentBy,
      fileUrl,
      fileType,
      timestamp: new Date(),
    };

    chat.messages.push(newMessage);
    chat.lastMessage = text || (fileType?.includes("image") ? "📷 Image" : "📎 File");
    chat.lastMessageTime = new Date();
    await chat.save();

    return NextResponse.json(chat, { status: 200 });
  } catch (err) {
    console.error("POST /messages error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
