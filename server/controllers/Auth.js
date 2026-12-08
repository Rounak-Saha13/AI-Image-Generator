import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { promisify } from "util";
import User from "../models/User.js";
import { createError } from "../error.js";
import { createToken } from "../utils/tokens.js";
import { demoAccounts } from "../utils/demoAccounts.js";

const scrypt = promisify(scryptCallback);

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
};

const verifyPassword = async (password, passwordHash) => {
  const [salt, storedHash] = passwordHash.split(":");
  if (!salt || !/^[a-f0-9]{128}$/i.test(storedHash || "")) return false;
  const hash = await scrypt(password, salt, 64);
  return timingSafeEqual(hash, Buffer.from(storedHash, "hex"));
};

const secureCompare = (left, right) => {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash) && left.length === right.length;
};

const issueSession = (res, user) => {
  const account = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  return res.status(200).json({
    success: true,
    token: createToken(account),
    user: account,
  });
};

export const register = async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password;
    const role = req.body.role || "user";

    if (!name || name.length > 60) {
      return next(createError(400, "Name must be between 1 and 60 characters"));
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return next(createError(400, "Enter a valid email address"));
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      return next(createError(400, "Password must be between 8 and 128 characters"));
    }
    if (!["user", "admin"].includes(role)) {
      return next(createError(400, "Choose a valid account type"));
    }

    if (role === "admin") {
      const setupKey = process.env.ADMIN_SETUP_KEY;
      if (!setupKey) {
        return next(createError(503, "Administrator setup is not configured"));
      }
      if (
        typeof req.body.setupKey !== "string" ||
        !secureCompare(req.body.setupKey, setupKey)
      ) {
        return next(createError(401, "Administrator setup key is incorrect"));
      }
      if (await User.exists({ role: "admin" })) {
        return next(createError(409, "The administrator account is already registered"));
      }
    }

    const user = await User.create({
      name,
      email,
      passwordHash: await hashPassword(password),
      role,
    });
    return issueSession(res, user);
  } catch (error) {
    if (error.code === 11000) {
      if (error.keyPattern?.role) {
        return next(createError(409, "The administrator account is already registered"));
      }
      return next(createError(409, "An account with this email already exists"));
    }
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password;
    const role = req.body.role;

    if (!email || typeof password !== "string" || !["admin", "user"].includes(role)) {
      return next(createError(400, "Email, password, and account type are required"));
    }

    if (role === "admin") {
      if (
        process.env.NODE_ENV === "development" &&
        secureCompare(email, demoAccounts.admin.email) &&
        secureCompare(password, demoAccounts.admin.password)
      ) {
        return issueSession(res, demoAccounts.admin);
      }

      const admin = await User.findOne({ email, role: "admin" }).select("+passwordHash");
      if (
        !admin ||
        admin.isBlocked ||
        !(await verifyPassword(password, admin.passwordHash))
      ) {
        return next(createError(401, "Email or password is incorrect"));
      }
      return issueSession(res, admin);
    }

    if (
      process.env.NODE_ENV === "development" &&
      secureCompare(email, demoAccounts.editor.email)
    ) {
      if (!secureCompare(password, demoAccounts.editor.password)) {
        return next(createError(401, "Email or password is incorrect"));
      }
      return issueSession(res, demoAccounts.editor);
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    if (
      !user ||
      user.isBlocked ||
      !(await verifyPassword(password, user.passwordHash))
    ) {
      return next(createError(401, "Email or password is incorrect"));
    }

    return issueSession(res, user);
  } catch (error) {
    return next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    if (req.user.sub.startsWith("demo-")) {
      return next(createError(403, "Demo accounts cannot update profile details"));
    }

    const user = await User.findById(req.user.sub).select("+passwordHash");
    if (!user) {
      return next(createError(404, "Account not found"));
    }

    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const newPassword =
      typeof req.body.newPassword === "string" ? req.body.newPassword : "";

    if (!name || name.length > 60) {
      return next(createError(400, "Name must be between 1 and 60 characters"));
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return next(createError(400, "Enter a valid email address"));
    }
    if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) {
      return next(createError(400, "New password must be between 8 and 128 characters"));
    }

    const credentialsChanged = email !== user.email || Boolean(newPassword);
    if (
      credentialsChanged &&
      (typeof req.body.currentPassword !== "string" ||
        !(await verifyPassword(req.body.currentPassword, user.passwordHash)))
    ) {
      return next(createError(401, "Current password is incorrect"));
    }

    user.name = name;
    user.email = email;
    if (newPassword) {
      user.passwordHash = await hashPassword(newPassword);
    }
    await user.save();

    return issueSession(res, user);
  } catch (error) {
    if (error.code === 11000) {
      return next(createError(409, "An account with this email already exists"));
    }
    return next(error);
  }
};
