import { NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
    try {
        const {name, email, password } = await req.json();

        if (!name || !email || !password) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }
        if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(email)) {
            return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
        }
        if (password.length < 8) {
            return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
        }
        if (!/(?=.*[A-Za-z])(?=.*\d)(?=.*[^\w\s])/.test(password)) {
            return NextResponse.json(
                { error: 'Password must include letters, numbers, and special characters' },
                { status: 400 }
            )
        }
        await mongoose.connect(process.env.MONGODB_URI);
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: "User already exists" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            nut_id: null,
            provider: "credentials",
            image:null,
            emailVerified: new Date(),
        });
        await newUser.save()
        console.log("New user created:", newUser);
        return NextResponse.json({ success: true })

    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}