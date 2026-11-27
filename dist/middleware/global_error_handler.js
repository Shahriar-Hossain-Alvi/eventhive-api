import send_response from "../utils/response_structure";
const global_error_handler = (err, req, res, next) => {
    console.error(err.stack);
    const status_code = err.status_code || 500;
    const error_message = err.message || "Internal Server Error";
    const errors = err.errors || [];
    send_response(res, {
        status_code,
        success: false,
        message: error_message,
        errors: errors
    });
};
export default global_error_handler;
//# sourceMappingURL=global_error_handler.js.map