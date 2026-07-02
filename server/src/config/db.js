import mongoose from "mongoose";
import { env } from "./env.js";

export const dbState = { mode: "memory", connected: false };

export async function connectDatabase() {
  if (!env.MONGODB_URI) {
    dbState.mode = "memory";
    dbState.connected = false;
    console.log("Database: in-memory mode");
    return dbState;
  }

  try {
    await mongoose.connect(env.MONGODB_URI);
    dbState.mode = "mongo";
    dbState.connected = true;
    console.log("Database: MongoDB connected");
  } catch (error) {
    dbState.mode = "memory";
    dbState.connected = false;
    console.warn("MongoDB unavailable; falling back to memory mode:", error.message);
  }

  return dbState;
}
