import { Router } from "express";
import { login, register } from "../controllers/authController";
import { validateBody } from "../middlewares/validate";
import { loginSchema, signupSchema } from "../zodSchemas";

const router = Router();

router.post("/register", validateBody(signupSchema), register);
router.post("/login", validateBody(loginSchema), login);

export default router;
