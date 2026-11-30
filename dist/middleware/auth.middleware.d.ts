import type { NextFunction, Request, Response } from "express";
import type { TRole } from "../types/User.type";
declare const auth_middleware: (...allowed_roles: TRole[]) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export default auth_middleware;
//# sourceMappingURL=auth.middleware.d.ts.map