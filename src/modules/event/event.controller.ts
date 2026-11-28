import type { NextFunction, Request, Response } from "express";
import send_response from "../../utils/response_structure";
import { event_service } from "./event.service";


const create_event = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await event_service.create_event(req.body);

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

export const event_controller = {
  create_event
};
