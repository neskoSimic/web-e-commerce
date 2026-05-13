import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  patchProduct,
} from "../controllers/productsController";
import { requireAuth } from "../middlewares/authMiddleware";
import { validateBody } from "../middlewares/validate";
import { createProductSchema, patchProductSchema } from "../zodSchemas";

const router = Router();

router.post("/", requireAuth, validateBody(createProductSchema), createProduct);
router.get("/", listProducts);
router.get("/:productId", getProduct);
router.patch(
  "/:productId",
  requireAuth,
  validateBody(patchProductSchema),
  patchProduct
);
router.delete("/:productId", requireAuth, deleteProduct);

export default router;
