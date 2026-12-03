
import { trackEventSchema } from "./analytics.validation.js";
import { trackEvent } from "./analytics.service.js";

export const recordEvent = async (req, res, next) => {
    try {
        const parsed = trackEventSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid analytics event.",
                errors: parsed.error.flatten(),
            });
        }

        const result = await trackEvent({
            ...parsed.data,
            userId: req.user?._id,
            sessionId: req.body.sessionId || req.get("x-session-id"),
        });

        res.status(202).json({
            success: true,
            message: result.duplicate
                ? "Event already recorded."
                : "Event recorded.",
            duplicate: result.duplicate,
        });
    } catch (error) {
        next(error);
    }
};
