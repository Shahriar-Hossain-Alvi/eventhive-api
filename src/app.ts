import express, {
  type Application,
} from "express";
import cors from "cors";
import { auth_router } from "./modules/auth/auth.route";
import global_error_handler from "./middleware/error.middleware";
import { event_router } from "./modules/event/event.route";
import { booking_router } from "./modules/booking/booking.route";

// Express.js app configurations
const app: Application = express();

const corsOptions = {
    origin: '*',
    optionsSuccessStatus: 200
}

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

// endpoints
app.use("/api/v1/auth", auth_router);
app.use("/api/v1/events", event_router);
app.use("/api/v1/bookings", booking_router);


app.use(global_error_handler);
export default app;