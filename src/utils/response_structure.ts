import type { Response } from "express";
import type { TResponse } from "../types/send_response.type";

const send_response = <T>(res: Response, response_structure: TResponse<T>) =>{
    res.status(response_structure.status_code).json({
        success: response_structure.success,
        message: response_structure.message,
        data: response_structure.data,
        errors: response_structure.errors
    })   
}

export default send_response;