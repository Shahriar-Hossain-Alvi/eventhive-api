import type { TErrorSource } from "../types/app_error.types";
declare class AppError extends Error {
    status_code: number;
    errors: TErrorSource[];
    constructor(status_code: number, message: string, errors: TErrorSource[]);
}
export default AppError;
//# sourceMappingURL=app_error.d.ts.map