import type { Response } from "express";
import type { TResponse } from "../types/send_response.type";
declare const send_response: <T>(res: Response, response_structure: TResponse<T>) => void;
export default send_response;
//# sourceMappingURL=response_structure.d.ts.map