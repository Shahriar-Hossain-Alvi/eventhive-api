import type { NextFunction, Request, Response } from "express";
import { auth_service } from "./auth.service";
import send_response from "../../utils/response_structure";
import type { ISignup } from "./auth.interface";

const signup_user = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await auth_service.create_user(req.body);

    send_response(res, {
      message: "User created successfully",
      status_code: 201,
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error(error);
    next(error);
  }
};

export const auth_controller = {
  signup_user,
};
