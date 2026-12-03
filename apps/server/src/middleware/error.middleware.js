/**
 * 404 handler for unmatched routes.
 */
export const notFoundMiddleware = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
};

/**
 * Global Express error handler normalizing application, Mongoose, and JSON errors.
 */
export const errorMiddleware = (err, req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body",
        });
    }

    if (err?.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: `Invalid ${err.path || "identifier"}`,
        });
    }

    if (err?.name === "ValidationError") {
        const errors = Object.fromEntries(
            Object.entries(err.errors || {}).map(([field, detail]) => [
                field,
                detail.message,
            ])
        );
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors,
        });
    }

    if (err?.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "A record with these unique details already exists",
        });
    }

    if (err?.name === "MulterError") {
        let message = err.message || "Invalid file upload";
        if (err.code === "LIMIT_FILE_SIZE") {
            message = "Each image must be 5 MB or smaller";
        } else if (err.code === "LIMIT_FILE_COUNT") {
            message = "You can upload up to 10 images at a time";
        }
        return res.status(400).json({
            success: false,
            message,
        });
    }

    const status = err?.status || err?.statusCode || 500;
    const isProduction = process.env.NODE_ENV === "production";

    if (status >= 500) {
        console.error(err);
    }

    const payload = {
        success: false,
        message:
            status >= 500 && isProduction
                ? "Internal server error"
                : err?.message || "Internal server error",
    };

    if (err?.details !== undefined && (!isProduction || status < 500)) {
        payload.errors = err.details;
    }

    return res.status(status).json(payload);
};
