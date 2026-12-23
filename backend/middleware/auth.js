import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

function verifyToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return { id: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}

export function authenticate(req, res, next) {
  const user = verifyToken(req);
  if (!user) {
    const header = req.headers.authorization || "";
    const bad = header.startsWith("Bearer ");
    return res
      .status(401)
      .json({ message: bad ? "Invalid or expired token" : "Please log in" });
  }
  req.user = user;
  next();
}

export function optionalAuth(req, res, next) {
  const user = verifyToken(req);
  if (user) {
    req.user = user;
  } else {
    const gid = req.headers["x-guest-id"];
    req.guestId = typeof gid === "string" && gid.trim() ? gid.trim() : null;
  }
  next();
}
