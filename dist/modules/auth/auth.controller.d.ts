import type { NextFunction, Request, Response } from "express";
declare const signup_user: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const login_user: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const auth_controller: {
    signup_user: typeof signup_user;
    login_user: typeof login_user;
};
export {};
//# sourceMappingURL=auth.controller.d.ts.map