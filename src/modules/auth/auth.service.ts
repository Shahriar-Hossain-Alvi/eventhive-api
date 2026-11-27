import type { TErrorSource } from "../../types/app_error.types";
import AppError from "../../utils/app_error";
import type { ISignup } from "./auth.interface";

const create_user = async (data: ISignup) => {
  console.log(data);
  const errors: TErrorSource[] = [];

  if (!data.name) errors.push({ field: "name", message: "Name is required" });
  if (!data.email) errors.push({ field: "email", message: "Email is required" });
  if (!data.password) errors.push({ field: "password", message: "Password is required" });

  if (errors.length > 0) throw new AppError(400, "Validation Error", errors);

  return data;
};

export const auth_service = {
  create_user,
};
