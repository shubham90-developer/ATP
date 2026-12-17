// Replaces the old audit-website service seed. Run npm run seed:services.
import "dotenv/config";
import mongoose from "mongoose";
import { ensureServicesPage } from "../modules/services/services.model";

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set MONGODB_URI in .env");
  await mongoose.connect(uri);
  try {
    const page = await ensureServicesPage();
    console.log("ATP Services ready:", page.services.length, "services");
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
