/**
 * One-time script to create the first admin user.
 * Run: MONGODB_URI=... node scripts/seed-admin.mjs your@email.com YourPassword
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Set MONGODB_URI");
  process.exit(1);
}

const email = process.argv[2];
const password = process.argv[3];
if (!email || !password) {
  console.error("Usage: node scripts/seed-admin.mjs <email> <password>");
  process.exit(1);
}

const AdminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const Admin = mongoose.models?.Admin ?? mongoose.model("Admin", AdminSchema);

async function main() {
  await mongoose.connect(MONGODB_URI);
  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log("Admin with this email already exists.");
    process.exit(0);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.create({ email, passwordHash, name: email });
  console.log("Admin created:", email);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
