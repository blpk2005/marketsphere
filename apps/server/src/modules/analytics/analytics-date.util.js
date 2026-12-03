import { createError } from "../../utils/appError.js";

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const PRESET_DAYS = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
};

const parseBoundary = (raw, isEnd = false) => {
    if (!raw || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    const iso = DATE_ONLY_REGEX.test(trimmed)
        ? `${trimmed}T${isEnd ? "23:59:59.999" : "00:00:00.000"}Z`
        : trimmed;
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
        throw createError(`Invalid date parameter: ${raw}`, 400);
    }

    return date;
};

/**
 * Parses ?range=7d|30d|90d|all or explicit ?startDate=...&endDate=... query params.
 */
export const parseAnalyticsDateRange = (query = {}) => {
    const rawRange =
        typeof query.range === "string" ? query.range.trim().toLowerCase() : "";
    let start = parseBoundary(query.startDate, false);
    let end = parseBoundary(query.endDate, true);

    if (!start && !end && rawRange && rawRange !== "all") {
        const days = PRESET_DAYS[rawRange];
        if (!days) {
            throw createError(
                "Invalid range parameter. Use 7d, 30d, 90d, or all.",
                400
            );
        }
        end = new Date();
        start = new Date(end);
        start.setUTCDate(start.getUTCDate() - (days - 1));
        start.setUTCHours(0, 0, 0, 0);
    }

    if (start && end && start > end) {
        throw createError("startDate cannot be after endDate.", 400);
    }

    let dateMatch = null;
    if (start || end) {
        dateMatch = {};
        if (start) dateMatch.$gte = start;
        if (end) dateMatch.$lte = end;
    }

    return {
        range: rawRange || (start || end ? "custom" : "all"),
        startDate: start ? start.toISOString().slice(0, 10) : null,
        endDate: end ? end.toISOString().slice(0, 10) : null,
        dateMatch,
    };
};
