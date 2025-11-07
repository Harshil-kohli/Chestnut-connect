import { NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/models/User";

async function connect() {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(process.env.MONGODB_URI);
}

export async function GET() {
  await connect();
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(users);
}

export async function POST(req) {
  await connect();
  try {
    const { name, nut_id } = await req.json();
    if (!name || !/^\d{8}$/.test(nut_id)) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const exists = await User.findOne({ nut_id });
    if (exists) return NextResponse.json({ error: "NUT already in use" }, { status: 409 });
    const user = await User.create({ name, nut_id });
    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
