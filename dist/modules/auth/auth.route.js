import { Router } from "express";
import { auth_controller } from "./auth.controller";
const router = Router();
router.post("/signup", auth_controller.signup_user);
router.post("/login", auth_controller.signup_user);
export const auth_router = router;
//# sourceMappingURL=auth.route.js.map