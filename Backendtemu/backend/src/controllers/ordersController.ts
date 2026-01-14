import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../database";
import { Order } from "../entities/Order";
import { Product } from "../entities/Product";
import { User } from "../entities/User";
import { ApiError } from "../middlewares/errorMiddleware";
import { io } from "../socket";

export async function createOrder(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const meJwt = res.locals.user;
  if (!meJwt) return next(new ApiError(401, "NOT_AUTHENTICATED"));

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const { product_id, quantity, value, user_id } = req.body as {
      product_id: string;
      quantity: number;
      value: number;
      user_id?: string;
    };

    if (user_id && user_id !== meJwt.user_id) {
      throw new ApiError(403, "NOT_YOURS");
    }

    const userRepo = queryRunner.manager.getRepository(User);
    const prodRepo = queryRunner.manager.getRepository(Product);
    const orderRepo = queryRunner.manager.getRepository(Order);

    const me = await userRepo.findOne({
      where: { user_id: meJwt.user_id },
    });
    if (!me) throw new ApiError(401, "NOT_AUTHENTICATED");

    const p = await prodRepo.findOne({ where: { product_id } });
    if (!p) throw new ApiError(404, "NO_SUCH_ENTITY");

    if (quantity > p.quantity) throw new ApiError(409, "OUT_OF_STOCK");

    p.quantity -= quantity;
    await prodRepo.save(p);

    const order = orderRepo.create({
      quantity,
      value,
      user: me,
      product: p,
    });
    await orderRepo.save(order);

    await queryRunner.commitTransaction();

    io.to(`product:${p.product_id}`).emit("product:update", {
      product_id: p.product_id,
      quantity: p.quantity,
    });

    return res.status(201).json({
      failed: false,
      order: {
        order_id: order.order_id,
        product_title: p.title,
        product_value: value,
        product_quantity: quantity,
        created_at: order.created_at,
      },
    });
  } catch (e) {
    await queryRunner.rollbackTransaction();
    return next(e);
  } finally {
    await queryRunner.release();
  }
}

export async function listOrdersByUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const meJwt = res.locals.user;
  if (!meJwt) return next(new ApiError(401, "NOT_AUTHENTICATED"));

  try {
    const { userId } = req.params;
    if (userId !== meJwt.user_id) return next(new ApiError(403, "NOT_YOURS"));

    const limit = Math.min(
      Math.max(parseInt(String(req.query.limit ?? "10")), 1),
      25
    );
    const page = Math.max(parseInt(String(req.query.page ?? "1")), 1);

    const repo = AppDataSource.getRepository(Order);
    const [items, total] = await repo.findAndCount({
      where: { user: { user_id: userId } },
      order: { created_at: "DESC" },
      skip: (page - 1) * limit,
      take: limit,
    });

    const orders = items.map((o) => ({
      order_id: o.order_id,
      value: o.value,
      quantity: o.quantity,
      user_id: o.user.user_id,
      product_id: o.product.product_id,
      created_at: o.created_at,
    }));

    return res.json({ failed: false, orders, total });
  } catch (e) {
    return next(e);
  }
}
