import jwt from "jsonwebtoken";

const isProd = () => process.env.NODE_ENV === "production";

export const cookieOptions = () => ({
  httpOnly: true, // JavaScript in the browser cannot read this cookie
  secure: isProd(), // HTTPS only in production
  // Frontend and backend are on different domains on Vercel, so production needs "none"
  sameSite: isProd() ? "none" : "lax",
  path: "/",
});

export const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

export const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    ...cookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie("token", cookieOptions());
};
