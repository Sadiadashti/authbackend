import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { clearAuthCookie } from "../utils/token.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ success: false, message: "Not authenticated. Please log in." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError" || err.name === "JsonWebTokenError") {
      clearAuthCookie(res);
      return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
    }
    next(err);
  }
};
