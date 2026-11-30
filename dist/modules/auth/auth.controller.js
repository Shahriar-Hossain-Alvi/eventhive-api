import { auth_service } from "./auth.service";
import send_response from "../../utils/response_structure";
const signup_user = async (req, res, next) => {
    try {
        const result = await auth_service.create_user(req.body);
        send_response(res, {
            message: "User registered successfully",
            status_code: 201,
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const login_user = async (req, res, next) => {
    try {
        const result = await auth_service.login_user(req.body);
        send_response(res, {
            message: "Login successful",
            status_code: 200,
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const auth_controller = {
    signup_user,
    login_user
};
//# sourceMappingURL=auth.controller.js.map