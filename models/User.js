import mongoose from "mongoose";
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, default: null },
  nut_id: { type: String, default: null, unique: true },
  provider: { type: String, default: "credentials" }, 
  image: { type: String, default: null },
  emailVerified: { type: Date, default: null },
}, { timestamps: true });

// Compound unique index for email and provider
userSchema.index({ email: 1, provider: 1 }, { unique: true });

export default mongoose.models?.User || model("User", userSchema);