import send_response from "../../utils/response_structure";
import { event_service } from "./event.service";
import AppError from "../../utils/app_error";
const create_event = async (req, res, next) => {
    try {
        if (!req?.user) {
            throw new AppError(401, "unauthorized", [
                { field: "authorization", message: "Access token is required" },
            ]);
        }
        const result = await event_service.create_event(req?.user.id, req.body);
        send_response(res, {
            message: "Event created successfully",
            status_code: 201,
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const get_all_events = async (req, res, next) => {
    try {
        const search = req?.query ? req?.query.search?.toString() : undefined;
        const result = await event_service.get_all_events(search);
        send_response(res, {
            message: "Events retrieved successfully",
            status_code: 200,
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const get_single_events = async (req, res, next) => {
    try {
        const event_id = req.params.id;
        if (!event_id || Number.isNaN(Number(event_id))) {
            throw new AppError(400, "invalid event id", [
                { field: "id", message: "Event id is required" },
            ]);
        }
        const result = await event_service.get_single_events(Number(event_id));
        send_response(res, {
            message: "Events retrieved successfully",
            status_code: 200,
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const update_an_event = async (req, res, next) => {
    try {
        const event_id = req.params.id;
        const organizer_id = req?.user?.id;
        const update_data = req?.body;
        if (!event_id || Number.isNaN(Number(event_id))) {
            throw new AppError(400, "invalid event id", [
                { field: "id", message: "Event id is required" },
            ]);
        }
        if (!organizer_id) {
            throw new AppError(401, "unauthorized", [
                { field: "authorization", message: "Access token is required" },
            ]);
        }
        if (Object.keys(update_data).length === 0) {
            throw new AppError(400, "invalid data", [
                { field: "data", message: "Data is required" },
            ]);
        }
        const result = await event_service.update_an_event(Number(event_id), organizer_id, update_data);
        send_response(res, {
            status_code: 200,
            success: true,
            message: "Event updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const delete_an_event = async (req, res, next) => {
    try {
        const event_id = req.params.id;
        const organizer_id = req?.user?.id;
        if (!event_id || Number.isNaN(Number(event_id))) {
            throw new AppError(400, "invalid event id", [
                { field: "id", message: "Event id is required" },
            ]);
        }
        if (!organizer_id) {
            throw new AppError(401, "unauthorized", [
                { field: "authorization", message: "Access token is required" },
            ]);
        }
        const result = await event_service.delete_an_event(Number(event_id), organizer_id);
        send_response(res, {
            status_code: 200,
            success: true,
            message: "Event deleted successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const event_controller = {
    create_event,
    get_all_events,
    get_single_events,
    update_an_event,
    delete_an_event,
};
//# sourceMappingURL=event.controller.js.map