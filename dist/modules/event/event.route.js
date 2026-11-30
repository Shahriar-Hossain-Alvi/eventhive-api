import { request, Router } from "express";
import { event_controller } from "./event.controller";
import auth_middleware from "../../middleware/auth.middleware";
const router = Router();
router.post("/", auth_middleware("organizer"), event_controller.create_event);
router.get("/", auth_middleware(), event_controller.get_all_events);
router.get("/:id", auth_middleware(), event_controller.get_single_events);
router.patch("/:id", auth_middleware("organizer"), event_controller.update_an_event);
router.delete("/:id", auth_middleware("organizer"), event_controller.delete_an_event);
export const event_router = router;
//# sourceMappingURL=event.route.js.map