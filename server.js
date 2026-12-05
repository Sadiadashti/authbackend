import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

app.set("trust proxy", 1); // needed for secure cookies behind Vercel's proxy
app.use(helmet());
app.use(
  cors({
    origin: (process.env.CLIENT_URL || "http://localhost:5173").split(","),
    credentials: true, // allow the browser to send/receive the auth cookie
  })
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Make sure the DB is connected before handling any request (works locally and on serverless)
app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    err.statusCode = 503;
    err.message = "Database connection failed";
    console.error("DB error:", err);
    next(err);
  }
});

app.get("/", (_req, res) => res.json({ success: true, message: "MERN Auth API is running" }));
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

export default app;
