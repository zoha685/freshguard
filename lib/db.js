import mongoose from "mongoose";

// Reuse one connection, because Vercel may run this code many times.
const cached = global._mongoose || (global._mongoose = { promise: null });

export async function connectDB() {
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, { bufferCommands: false })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }
  return cached.promise;
}
