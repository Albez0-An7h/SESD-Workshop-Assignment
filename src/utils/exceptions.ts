export class CustomError extends Error {
    public statusCode: number;
    public isOperational: boolean;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class ResourceNotFoundException extends CustomError {
    constructor(resource: string, id?: string) {
        const msg = id ? `${resource} with id ${id} not found` : `${resource} not found`;
        super(msg, 404);
    }
}

export class BadRequestException extends CustomError {
    constructor(message: string) {
        super(message, 400);
    }
}

export class UnauthorizedException extends CustomError {
    constructor(message: string = 'You need to be logged in for this') {
        super(message, 401);
    }
}

export class ConflictException extends CustomError {
    constructor(message: string) {
        super(message, 409);
    }
}

export class ValidationException extends CustomError {
    constructor(message: string) {
        super(message, 422);
    }
}