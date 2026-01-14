import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";
import { ApiError } from "./errorMiddleware";

export const validateBody =
  (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
      return next(new ApiError(400, "INVALID_DATA", parsed.error.issues));
    req.body = parsed.data;
    return next();
  };
