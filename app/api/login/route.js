import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import User from '@/models/User'
import bcrypt from 'bcryptjs'

export async function POST(req) {
  try {
    const {email, password } = await req.json()
        if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(email)) {
          return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
        }
        if (password.length < 8) {
          return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
        }
        if (!/(?=.*[A-Za-z])(?=.*\d)(?=.*[^\w\s])/.test(password)) {
      return NextResponse.json(
        { error: 'Password must contain at least one letter, one number, and one special character' },
        { status: 400 }
      )
        }

    await mongoose.connect(process.env.MONGODB_URI)

    const user = await User.findOne({ email })

    if (!user) {
      return NextResponse.json({ error: 'No account found with this email' }, { status: 404 })
    }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        nut_id: user.nut_id
      }
    })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
