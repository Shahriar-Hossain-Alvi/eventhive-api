import type { NextFunction, Request, Response } from "express";
import send_response from "../utils/response_structure";
import type { TErrorSource } from "../types/app_error.types";
import { stat } from "fs";

const global_error_handler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
    console.error(err.stack);
    const status_code = err.status_code || 500;
    const error_message = status_code === 500 ? "Internal server error" : err.message;
    const errors: TErrorSource[] = err.errors || [];

    send_response(res, {
        status_code,
        success: false,
        message: error_message,
        errors: errors
    })
};
export default global_error_handler;