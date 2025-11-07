// app/api/chats/[chatId]/route.js
import connect from "@/lib/mongoose";
import Chat from "@/models/Chat";

export async function GET(req, context) {
  try {
    await connect();
    const params = await context.params; // ✅ unwrap the promise
    const chatId = params?.chatId;
    if (!chatId) return new Response(JSON.stringify({ error: "chatId required" }), { status: 400 });

    let chat = null;
    try {
      chat = await Chat.findById(chatId).lean();
    } catch (e) {
      chat = null;
    }

    if (!chat) return new Response(JSON.stringify({ error: "Chat not found", chatId }), { status: 404 });

    return new Response(JSON.stringify(chat), { status: 200 });
  } catch (err) {
    console.error("GET /api/chats/[chatId] error:", err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
