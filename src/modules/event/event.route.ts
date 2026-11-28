import { request, Router } from "express";
import { event_controller } from "./event.controller";
import auth_middleware from "../../middleware/auth.middleware";

const router = Router();

router.post("/", auth_middleware("organizer"), event_controller.create_event);

export const event_router = router;
