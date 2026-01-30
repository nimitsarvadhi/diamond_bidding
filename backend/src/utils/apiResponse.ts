import { Response } from 'express';

interface ApiResponseData<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
}

class ApiResponse {
  // Success response (200)
  static success<T>(res: Response, message: string, data?: T): Response {
    const response: ApiResponseData<T> = {
      success: true,
      message,
      data,
    };
    return res.status(200).json(response);
  }

  // Created response (201)
  static created<T>(res: Response, message: string, data?: T): Response {
    const response: ApiResponseData<T> = {
      success: true,
      message,
      data,
    };
    return res.status(201).json(response);
  }

  // Bad request response (400)
  static badRequest(res: Response, message: string, errors?: unknown): Response {
    const response: ApiResponseData<null> = {
      success: false,
      message,
      errors,
    };
    return res.status(400).json(response);
  }

  // Unauthorized response (401)
  static unauthorized(res: Response, message: string = 'Unauthorized'): Response {
    const response: ApiResponseData<null> = {
      success: false,
      message,
    };
    return res.status(401).json(response);
  }

  // Forbidden response (403)
  static forbidden(res: Response, message: string = 'Forbidden'): Response {
    const response: ApiResponseData<null> = {
      success: false,
      message,
    };
    return res.status(403).json(response);
  }

  // Not found response (404)
  static notFound(res: Response, message: string = 'Resource not found'): Response {
    const response: ApiResponseData<null> = {
      success: false,
      message,
    };
    return res.status(404).json(response);
  }

  // Conflict response (409)
  static conflict(res: Response, message: string): Response {
    const response: ApiResponseData<null> = {
      success: false,
      message,
    };
    return res.status(409).json(response);
  }

  // Internal server error response (500)
  static error(res: Response, message: string = 'Internal server error', errors?: unknown): Response {
    const response: ApiResponseData<null> = {
      success: false,
      message,
      errors,
    };
    return res.status(500).json(response);
  }
}

export default ApiResponse;
