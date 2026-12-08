import { createError } from "../error.js";
import { verifyToken } from "../utils/tokens.js";
import User from "../models/User.js";

const requireAuth = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(createError(401, "Please sign in to continue"));
  }

  try {
    req.user = verifyToken(token);
    if (req.user.sub.startsWith("demo-")) {
      if (process.env.NODE_ENV !== "development") {
        return next(createError(401, "Invalid or expired session"));
      }
      return next();
    }

    const account = await User.findById(req.user.sub).select("role isBlocked");
    if (!account || account.role !== req.user.role) {
      return next(createError(401, "Invalid or expired session"));
    }
    if (account.isBlocked) {
      return next(createError(403, "This account has been blocked"));
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

export default requireAuth;

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return next(createError(403, "Administrator access is required"));
  }
  return next();
};
