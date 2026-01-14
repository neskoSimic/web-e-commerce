import { Router } from "express";
import { createOrder, listOrdersByUser } from "../controllers/ordersController";
import { requireAuth } from "../middlewares/authMiddleware";
import { validateBody } from "../middlewares/validate";
import { createOrderSchema } from "../zodSchemas";

const router = Router();

router.post("/", requireAuth, validateBody(createOrderSchema), createOrder);
router.get("/:userId", requireAuth, listOrdersByUser);

export default router;
