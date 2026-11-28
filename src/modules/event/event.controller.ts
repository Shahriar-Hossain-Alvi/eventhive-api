import type { NextFunction, Request, Response } from "express";
import send_response from "../../utils/response_structure";
import { event_service } from "./event.service";
import AppError from "../../utils/app_error";

const create_event = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req?.user) {
      throw new AppError(
        401, "unauthorized", [{ field: "authorization", message: "Access token is required" }],
      )
    }
    const result = await event_service.create_event(req?.user.id, req.body);

    send_response(res, {
      message: "Event created successfully",
      status_code: 201,
      success: true,
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

const get_all_events = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req?.query ? (req?.query.search)?.toString() : undefined;

    const result = await event_service.get_all_events(search);

    send_response(res, {
      message: "Events retrieved successfully",
      status_code: 200,
      success: true,
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

const get_single_events = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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
  } catch (error: any) {
    next(error);
  }
};

export const event_controller = {
  create_event, get_all_events, get_single_events
};
