class AppError extends Error {
    status_code;
    errors;
    constructor(status_code, message, errors) {
        super(message);
        this.status_code = status_code;
        this.errors = errors;
    }
}
export default AppError;
//# sourceMappingURL=app_error.js.map