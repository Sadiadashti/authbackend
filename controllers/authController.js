import User from "../models/User.js";
import { generateToken, setAuthCookie, clearAuthCookie } from "../utils/token.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const fail = (res, status, message, errors) =>
  res.status(status).json({ success: false, message, ...(errors && { errors }) });

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    const errors = {};

    if (!name || name.trim().length < 2) errors.name = "Name must be at least 2 characters";
    if (!email || !EMAIL_REGEX.test(email)) errors.email = "Enter a valid email address";
    if (!password || !PASSWORD_REGEX.test(password))
      errors.password = "Password needs 8+ characters with uppercase, lowercase and a number";
    if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match";

    if (Object.keys(errors).length) return fail(res, 400, "Please fix the highlighted fields", errors);

    const normalizedEmail = email.toLowerCase().trim();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return fail(res, 409, "An account with this email already exists", { email: "Email already registered" });

    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });

    res.status(201).json({
      success: true,
      message: "Account created successfully. Please log in.",
      user,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return fail(res, 400, "Email and password are required");

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    // Same message for "no user" and "wrong password" so attackers can't discover which emails exist
    if (!user || !(await user.comparePassword(password))) {
      return fail(res, 401, "Invalid email or password");
    }

    setAuthCookie(res, generateToken(user._id));
    res.json({ success: true, message: "Welcome back!", user });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
export const logout = (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logged out successfully" });
};

// GET /api/auth/me  (protected)
export const getMe = (req, res) => {
  res.json({ success: true, user: req.user });
};
