import type { Request, Response, NextFunction, RequestHandler } from "express";
import { jwtHelper } from "../utils/jwtHelper.js";

type UserRole = "attendee" | "organizer";

const verifyToken: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      success: false,
      message: "Access Denied! Token not found!",
    });
    return;
  }

  const parts = authHeader.trim().split(/\s+/);

  let token: string;

  if (parts.length === 1 && parts[0]) {
    token = parts[0];
  } else if (
    parts.length === 2 &&
    parts[0]?.toLowerCase() === "bearer" &&
    parts[1]
  ) {
    token = parts[1];
  } else {
    res.status(401).json({
      success: false,
      message: "Invalid token",
    });
    return;
  }

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Invalid token",
    });
    return;
  }

  try {
    const decoded = jwtHelper.verifyToken(token);

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      !("id" in decoded) ||
      !("role" in decoded) ||
      typeof decoded.id !== "number" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
      });
      return;
    }

    req.user = {
      id: decoded.id,
      role: decoded.role as UserRole,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or Expired token.",
    });
  }
};

const authorizedRoles = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Forbidden - Don't have access!",
      });
      return;
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  authorizedRoles,
};
