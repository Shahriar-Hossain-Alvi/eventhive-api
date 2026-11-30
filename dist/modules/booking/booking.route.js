import { Router } from "express";
import auth_middleware from "../../middleware/auth.middleware";
import { booking_controller } from "./booking.controller";
const router = Router();
router.post("/", auth_middleware("organizer", "attendee"), booking_controller.book_event_ticket);
router.get("/", auth_middleware(), booking_controller.get_user_bookings);
router.patch("/:id/cancel", auth_middleware(), booking_controller.cancel_bookings);
export const booking_router = router;
//# sourceMappingURL=booking.route.js.map