import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "./errorMiddleware";

export type JwtPayload = { user_id: string; username: string };

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(new ApiError(401, "NOT_AUTHENTICATED"));
  }

  const token = header.slice("Bearer ".length);

  try {
    const secret = process.env.JWT_SECRET || "dev_secret";
    const payload = jwt.verify(token, secret) as JwtPayload;

    res.locals.user = payload; // ✅ sad postoji res
    return next();
  } catch {
    return next(new ApiError(401, "NOT_AUTHENTICATED"));
  }
}
