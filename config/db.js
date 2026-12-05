import mongoose from "mongoose";

// Cache the connection so serverless platforms (Vercel) don't reconnect on every request.
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Add it to backend/.env");
  }
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
      .then((m) => {
        console.log(`MongoDB connected: ${m.connection.host} / ${m.connection.name}`);
        return m;
      })
      .catch((err) => {
        cached.promise = null; // allow retry
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
};

export default connectDB;
