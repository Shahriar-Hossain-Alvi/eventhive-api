import type { TErrorSource } from "./app_error.types";
export type TResponse<T> = {
    status_code: number;
    success: boolean;
    message: string;
    data?: T;
    errors?: TErrorSource[];
};
//# sourceMappingURL=send_response.type.d.ts.map