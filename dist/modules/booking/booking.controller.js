import AppError from "../../utils/app_error";
import { booking_service } from "./booking.service";
import send_response from "../../utils/response_structure";
const book_event_ticket = async (req, res, next) => {
    try {
        if (!req?.user) {
            throw new AppError(401, "unauthorized", [
                { field: "authorization", message: "Access token is required" },
            ]);
        }
        const body = req?.body || undefined;
        if (!body || Object.keys(req.body).length === 0) {
            throw new AppError(400, "invalid data", [
                { field: "body", message: "Data is required" },
            ]);
        }
        if (Object.keys(req.body).length > 2) {
            throw new AppError(400, "invalid data", [
                { field: "body", message: "More than required data has been sent." },
            ]);
        }
        const result = await booking_service.book_event_ticket(req?.user.id, body);
        send_response(res, {
            message: "Tickets booked successfully",
            status_code: 201,
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const get_user_bookings = async (req, res, next) => {
    try {
        if (!req?.user) {
            throw new AppError(401, "unauthorized", [
                { field: "authorization", message: "Access token is required" },
            ]);
        }
        const result = await booking_service.get_user_bookings(req?.user.id);
        send_response(res, {
            message: "Bookings retrieved successfully",
            status_code: 200,
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const cancel_bookings = async (req, res, next) => {
    try {
        const booking_id = req.params.id;
        console.log(booking_id);
        if (!booking_id || Number.isNaN(Number(booking_id))) {
            throw new AppError(400, "invalid booking id", [
                { field: "id", message: "Booking id is required" },
            ]);
        }
        if (!req?.user) {
            throw new AppError(401, "unauthorized", [
                { field: "authorization", message: "Access token is required" },
            ]);
        }
        const result = await booking_service.cancel_bookings(Number(booking_id), req.user.id);
        send_response(res, {
            status_code: 200,
            success: true,
            message: "Bookings cancelled successfully",
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
export const booking_controller = {
    book_event_ticket,
    get_user_bookings,
    cancel_bookings,
};
//# sourceMappingURL=booking.controller.js.map