export class AppError extends Error {
    public readonly StatusCode: number;
    public readonly isOperational: boolean;
    public readonly details?: any;

    constructor(message: string, StatusCode: number, isOperational = true, details?: any){
        super(message);
        this.StatusCode = StatusCode;
        this.isOperational = isOperational;
        this.details = details;
        // Error.captureStackTrace(this);
        const errorConstructor = Error as any;
        if (errorConstructor.captureStackTrace) {
        errorConstructor.captureStackTrace(this, this.constructor);
      }
    }
}

//Not found error
export class NotFoundError extends AppError {
  constructor(message = 'Resources not found') {
    super(message, 404);
  }
}

//Validation error
export class ValidationError extends AppError {
  constructor(message = 'Invalid request data', details?: any) {
    super(message, 400, true, details);
  }
}

//Authentication Error
export class AuthenticationError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

//Forbidden Error
export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden Access Failed') {
    super(message, 403);
  }
}

//Database Error
export class DatabaseError extends AppError {
  constructor(message = 'Database Failed', details?: any) {
    super(message, 500, true, details);
  }
}

//Rate Limit Error (If user exceeds API limits)
export class RateLimitError extends AppError {
  constructor(message = 'Too Many Request, please try again later') {
    super(message, 429);
  }
}