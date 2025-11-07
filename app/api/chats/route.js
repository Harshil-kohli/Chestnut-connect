// app/api/chats/route.js
import connect from '@/lib/mongoose';
import Chat from '@/models/Chat';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions'; // if you have this

export async function GET(req) {
  await connect();
  // Optionally validate session:
  // const session = await getServerSession(authOptions);
  // if (!session) return new Response(JSON.stringify({ error: 'Not authenticated' }), { status: 401 });

  const url = new URL(req.url);
  const userId = url.searchParams.get('userId'); // or use session.user.id
  const filter = userId ? { participants: userId } : {};
  const chats = await Chat.find(filter).sort({ updatedAt: -1 }).lean();
  return new Response(JSON.stringify(chats), { status: 200 });
}

export async function POST(req) {
  await connect();
  const body = await req.json();
  // body should include participants, name, avatar, initial message optional
  const chat = await Chat.create(body);
  return new Response(JSON.stringify(chat), { status: 201 });
}
