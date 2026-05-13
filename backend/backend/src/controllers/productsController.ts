import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../database";
import { Product } from "../entities/Product";
import { User } from "../entities/User";
import { ApiError } from "../middlewares/errorMiddleware";

function isValidUrl(s: string) {
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}

function toProductDto(p: Product) {
  return {
    product_id: p.product_id,
    title: p.title,
    description: p.description ?? undefined,
    price: p.price,
    quantity: p.quantity,
    image_url: p.image_url,
    creator: { user_id: p.creator.user_id, username: p.creator.username },
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}

export async function createProduct(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const meJwt = res.locals.user;
  if (!meJwt) return next(new ApiError(401, "NOT_AUTHENTICATED"));

  try {
    const { title, description, price, quantity, image_url } = req.body as {
      title: string;
      description?: string;
      price: number;
      quantity: number;
      image_url: string;
    };

    if (!isValidUrl(image_url)) {
      return next(new ApiError(400, "BAD_IMAGE_DATA"));
    }

    const userRepo = AppDataSource.getRepository(User);
    const prodRepo = AppDataSource.getRepository(Product);

    const me = await userRepo.findOne({
      where: { user_id: meJwt.user_id },
    });
    if (!me) return next(new ApiError(401, "NOT_AUTHENTICATED"));

    const product = prodRepo.create({
      title,
      description: description ?? null,
      price,
      quantity,
      image_url,
      creator: me,
    });

    await prodRepo.save(product);
    return res
      .status(201)
      .json({ failed: false, product_id: product.product_id });
  } catch (e) {
    return next(e);
  }
}

export async function listProducts(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const limit = Math.min(
      Math.max(parseInt(String(req.query.limit ?? "10")), 1),
      25
    );
    const page = Math.max(parseInt(String(req.query.page ?? "1")), 1);
    const creator = req.query.creator ? String(req.query.creator) : undefined;
    const olderFirst = String(req.query.older_first ?? "false") === "true";

    const repo = AppDataSource.getRepository(Product);
    const qb = repo
      .createQueryBuilder("p")
      .leftJoinAndSelect("p.creator", "creator");

    if (creator) qb.andWhere("creator.user_id = :creator", { creator });

    qb.orderBy("p.created_at", olderFirst ? "ASC" : "DESC")
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return res.json({
      failed: false,
      products: items.map(toProductDto),
      total,
    });
  } catch (e) {
    return next(e);
  }
}

export async function getProduct(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const repo = AppDataSource.getRepository(Product);
    const p = await repo.findOne({
      where: { product_id: req.params.productId },
    });
    if (!p) return next(new ApiError(404, "NO_SUCH_ENTITY"));

    return res.json({ failed: false, product: toProductDto(p) });
  } catch (e) {
    return next(e);
  }
}

export async function patchProduct(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const meJwt = res.locals.user;
  if (!meJwt) return next(new ApiError(401, "NOT_AUTHENTICATED"));

  try {
    const repo = AppDataSource.getRepository(Product);
    const p = await repo.findOne({
      where: { product_id: req.params.productId },
    });
    if (!p) return next(new ApiError(404, "NO_SUCH_ENTITY"));

    if (p.creator.user_id !== meJwt.user_id) {
      return next(new ApiError(403, "NOT_YOURS"));
    }

    const body = req.body as Partial<{
      title: string;
      description: string;
      price: number;
      quantity: number;
      image_url: string;
    }>;

    if (body.image_url !== undefined && !isValidUrl(body.image_url)) {
      return next(new ApiError(400, "BAD_IMAGE_DATA"));
    }

    Object.assign(p, {
      ...body,

      ...(body.description !== undefined
        ? { description: body.description }
        : {}),
    });

    await repo.save(p);
    return res.json({ failed: false });
  } catch (e) {
    return next(e);
  }
}

export async function deleteProduct(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const meJwt = res.locals.user;
  if (!meJwt) return next(new ApiError(401, "NOT_AUTHENTICATED"));

  try {
    const repo = AppDataSource.getRepository(Product);
    const p = await repo.findOne({
      where: { product_id: req.params.productId },
    });
    if (!p) return next(new ApiError(404, "NO_SUCH_ENTITY"));

    if (p.creator.user_id !== meJwt.user_id) {
      return next(new ApiError(403, "NOT_YOURS"));
    }

    await repo.remove(p);
    return res.json({ failed: false });
  } catch (e) {
    return next(e);
  }
}
