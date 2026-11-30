import type { IUserResponse } from "../../types/User.type";
import type { ILogin, ISignup } from "./auth.interface";
declare const create_user: (data: ISignup) => Promise<any>;
declare const login_user: (data: ILogin) => Promise<{
    token: string;
    user: IUserResponse;
}>;
export declare const auth_service: {
    create_user: typeof create_user;
    login_user: typeof login_user;
};
export {};
//# sourceMappingURL=auth.service.d.ts.map