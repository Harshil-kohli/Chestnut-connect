// models/Chat.js
import mongoose from "mongoose";
const { Schema, model } = mongoose;

const MessageSchema = new Schema({
  text: { type: String, required: true },
  sentBy: { type: String, required: true }, // store nut_id or user identifier
  sent: { type: Boolean, default: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: true });

const ChatSchema = new Schema({
  name: { type: String },
  avatar: { type: String, default: null },
  nutId: { type: String, default: null }, // optional legacy field
  isOnline: { type: Boolean, default: false },
  participants: [{ type: String }], // store nut_id strings
  lastMessage: { type: String, default: null },
  lastMessageTime: { type: Date, default: null },
  messages: [MessageSchema],
}, { timestamps: true });

export default mongoose.models?.Chat || model("Chat", ChatSchema);
