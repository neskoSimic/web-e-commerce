import bcrypt from "bcryptjs";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../database";
import { User } from "../entities/User";
import { ApiError } from "../middlewares/errorMiddleware";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const repo = AppDataSource.getRepository(User);
    const { username, password } = req.body as {
      username: string;
      password: string;
    };

    const exists = await repo.findOne({ where: { username } });
    if (exists) return next(new ApiError(409, "DUPLICATE_USERNAME"));

    const password_hash = await bcrypt.hash(password, 10);
    const user = repo.create({ username, password_hash });
    await repo.save(user);

    return res.status(201).json({ failed: false, user_id: user.user_id });
  } catch (e) {
    return next(e);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const repo = AppDataSource.getRepository(User);
    const { username, password } = req.body as {
      username: string;
      password: string;
    };

    const user = await repo.findOne({ where: { username } });
    if (!user) return next(new ApiError(401, "INCORRECT_CREDENTIALS"));

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return next(new ApiError(401, "INCORRECT_CREDENTIALS"));

    const secret = process.env.JWT_SECRET || "dev_secret";
    const token = jwt.sign(
      { user_id: user.user_id, username: user.username },
      secret,
      { expiresIn: "7d" }
    );

    return res.json({ failed: false, token });
  } catch (e) {
    return next(e);
  }
}
