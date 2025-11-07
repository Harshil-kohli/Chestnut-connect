// app/api/chats/create-or-get/route.js
import connect from "@/lib/mongoose";
import Chat from "@/models/Chat";
import User from "@/models/User";

export async function POST(req) {
  try {
    await connect();
    const body = await req.json();
    const { nutA, nutB, requesterEmail } = body;
    if (!nutA || !nutB) return new Response(JSON.stringify({ error: "nutA and nutB required" }), { status: 400 });
    if (nutA === nutB) return new Response(JSON.stringify({ error: "Cannot create chat with yourself" }), { status: 400 });

    // Ensure both users exist
    const users = await User.find({ nut_id: { $in: [nutA, nutB] } }).select("name nut_id image email").lean();
    if (users.length < 2) return new Response(JSON.stringify({ error: "One or both Nut IDs not found" }), { status: 404 });

    // Look for existing chat where both participants exist (order-agnostic)
    const existing = await Chat.findOne({ participants: { $all: [nutA, nutB], $size: 2 } }).lean();
    if (existing) return new Response(JSON.stringify(existing), { status: 200 });

    // Create new chat with sensible defaults (use the other user's name/avatar for display)
    // Choose display name as other user's name for the requester
    // We'll store participants as array [nutA, nutB]
    // Optionally record "name" as concatenation of both names or the other user's name
    const userA = users.find(u => u.nut_id === nutA);
    const userB = users.find(u => u.nut_id === nutB);

    const newChat = await Chat.create({
      name: `${userB.name}`,
      avatar: userB.image || "/person_2.jpeg",
      participants: [nutA, nutB],
      messages: [],
      lastMessage: null,
      lastMessageTime: null,
    });

    return new Response(JSON.stringify(newChat), { status: 201 });
  } catch (err) {
    console.error("create-or-get chat error", err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
