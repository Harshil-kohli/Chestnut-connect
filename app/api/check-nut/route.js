import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import User from '@/models/User'

export async function POST(req) {
  const { nut_id } = await req.json()
  await mongoose.connect(process.env.MONGODB_URI)
  const exists = await User.findOne({ nut_id })
  return NextResponse.json({ available: !exists })
}
