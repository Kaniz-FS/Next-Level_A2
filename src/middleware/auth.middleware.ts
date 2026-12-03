import type { Request, Response, NextFunction, RequestHandler } from "express";

import type { JwtPayload } from "jsonwebtoken";
import { jwtHelper } from '../utils/jwtHelper';

const verifyToken: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      success: false,
      message: "Access Denied! Token not found!",
      data: null,
    });
    return;
  }

  try {
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        data: null,
      });
      return;
    }

    const decoded = jwtHelper.verifyToken(token);

    req.user = decoded as JwtPayload;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or Expired token.",
      data: null,
    });
  }
};

const authorizedRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as string)) {
      res.status(403).json({
        success: false,
        message: "Forbidden - Don't have access!",
        data: null,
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
