import type { JwtPayload } from "jsonwebtoken";
import type { IUserResponse } from "../types/User.type";

declare global{
    namespace Express {
        interface Request {
            user?: JwtPayload
        }
    }
}