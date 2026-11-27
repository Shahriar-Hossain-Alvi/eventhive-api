import type { Response } from "express";
import type { TResponse } from "../types/send_response.type";

const send_response = <T>(res: Response, data: TResponse<T>) =>{
    res.status(data.status_code).json({
        success: data.success,
        message: data.message,
        data: data.data,
        error: data.errors
    })   
}

export default send_response;