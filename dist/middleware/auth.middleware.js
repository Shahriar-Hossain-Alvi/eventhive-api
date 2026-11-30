import send_response from "../utils/response_structure";
import AppError from "../utils/app_error";
import jwt, {} from "jsonwebtoken";
import config from "../config/env";
import { pool } from "../config/db";
const auth_middleware = (...allowed_roles) => {
    return async (req, res, next) => {
        try {
            // get the token from the headers. Both Authorization: Bearer <token> and Authorization: <token> works.
            const request_header = req.headers.authorization;
            if (!request_header) {
                throw new AppError(401, "missing/invalid token", [
                    {
                        field: "authorization",
                        message: "Authorization header is required",
                    },
                ]);
            }
            const token = request_header.startsWith("Bearer ")
                ? request_header?.slice(7).trim()
                : request_header.trim();
            if (!token) {
                throw new AppError(401, "missing/invalid token", [
                    { field: "authorization", message: "Access token is required" },
                ]);
            }
            // check if the token is valid
            let decoded_token;
            try {
                decoded_token = jwt.verify(token, config.jwt_secret);
            }
            catch (error) {
                // if not valid, throw an error with status code 401
                throw new AppError(401, "missing/invalid token", [
                    {
                        field: "authorization",
                        message: error?.message || "Invalid, expired or malformed token",
                    },
                ]);
            }
            if (!decoded_token?.id || !decoded_token?.role) {
                throw new AppError(401, "missing/invalid token", [
                    {
                        field: "authorization",
                        message: "Invalid token payload",
                    },
                ]);
            }
            const result = await pool.query(`SELECT * FROM users WHERE id = $1 AND role = $2`, [
                decoded_token.id, decoded_token.role,
            ]);
            if (result.rows.length === 0) {
                throw new AppError(401, "user not found", [
                    { field: "authorization", message: "User not found" },
                ]);
            }
            // if valid but wrong role, throw an error with status code 403
            const user = result.rows[0];
            if (user.role !== decoded_token.role) {
                throw new AppError(403, "access denied", [
                    { field: "token", message: "Access denied" },
                ]);
            }
            // check role based permissions if passed
            if (allowed_roles.length > 0 && !allowed_roles.includes(user.role)) {
                throw new AppError(403, `callers role is not ${allowed_roles.join(" or ")}`, [{ field: "role", message: "Access denied" }]);
            }
            // after verifying the token, attach the decoded payload to req.user
            req.user = {
                id: decoded_token.id,
                role: decoded_token.role,
            };
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
export default auth_middleware;
//# sourceMappingURL=auth.middleware.js.map