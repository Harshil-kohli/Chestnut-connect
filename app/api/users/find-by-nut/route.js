// app/api/users/find-by-nut/route.js
import connect from "@/lib/mongoose";
import User from "@/models/User";

export async function POST(req) {
  try {
    await connect();
    const body = await req.json();
    const { nut_id } = body;
    if (!nut_id) return new Response(JSON.stringify({ error: "nut_id required" }), { status: 400 });

    const user = await User.findOne({ nut_id }).select("name nut_id image email").lean();
    if (!user) return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });

    return new Response(JSON.stringify(user), { status: 200 });
  } catch (err) {
    console.error("find-by-nut error", err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
