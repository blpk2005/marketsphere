import mongoose from "mongoose";

/**
 * Application error with explicit HTTP status code.
 */
export class AppError extends Error {
    constructor(message, status = 400, details = undefined) {
        super(message);
        this.name = "AppError";
        this.status = status;
        this.statusCode = status;
        if (details !== undefined) {
            this.details = details;
        }
    }
}

export const createError = (message, status = 400, details = undefined) =>
    new AppError(message, status, details);

/**
 * Throws a 400 AppError if the given value is not a valid MongoDB ObjectId.
 */
export const assertValidObjectId = (id, label = "ID") => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError(`Invalid ${label}`, 400);
    }
};
