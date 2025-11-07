import { NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "../../../models/User";

export async function PATCH(req) {
  try {
    const { email, nut_id } = await req.json();
    if (!email || !nut_id) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }
    if (nut_id.length !== 8 || !/^\d{8}$/.test(nut_id)) {
      return NextResponse.json(
        { error: "NUT must be exactly 8 digits" },
        { status: 400 }
      );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOneAndUpdate(
      { email },
      { nut_id },
      { new: true }
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    
    if (error.code === 11000 && error.keyPattern?.nut_id) {
      return NextResponse.json({ error: "This NUT ID is already in use" }, { status: 409 });
    }

    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
