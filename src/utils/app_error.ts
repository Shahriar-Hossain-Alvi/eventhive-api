import type { TErrorSource } from "../types/app_error.types";

class AppError extends Error {
  status_code: number;
  errors: TErrorSource[];

  constructor(status_code: number, message: string, errors: TErrorSource[]) {
    super(message);
    this.status_code = status_code;
    this.errors = errors;
  }
}

export default AppError;
