const send_response = (res, response_structure) => {
    res.status(response_structure.status_code).json({
        success: response_structure.success,
        message: response_structure.message,
        data: response_structure.data,
        errors: response_structure.errors
    });
};
export default send_response;
//# sourceMappingURL=response_structure.js.map