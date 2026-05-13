import { NextFunction, Request, Response } from "express";

export type ErrorCode =
  | "DUPLICATE_USERNAME"
  | "BAD_IMAGE_DATA"
  | "LOGGED_IN"
  | "INCORRECT_CREDENTIALS"
  | "INVALID_DATA"
  | "NO_SUCH_ENTITY"
  | "NOT_YOURS"
  | "NOT_AUTHENTICATED"
  | "OUT_OF_STOCK"
  | "INTERNAL_ERROR";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: ErrorCode,
    public extra?: unknown
  ) {
    super(code);
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      failed: true,
      code: err.code,
      ...(err.extra !== undefined ? { extra: err.extra } : {}),
    });
  }

  console.error(err);
  return res
    .status(500)
    .json({ failed: true, code: "INTERNAL_ERROR" satisfies ErrorCode });
}
