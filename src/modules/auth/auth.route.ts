import { Router } from "express";
import { authController } from "./auth.controller.js";

const router = Router();
router.post("/signup", authController.userRegistration);

export const authRoute = router;
