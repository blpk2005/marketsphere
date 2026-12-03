const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const getAllowedOrigins = () => {
    const raw = process.env.CLIENT_URL || "http://localhost:5173";
    const configured = raw
        .split(",")
        .map((origin) => origin.trim().replace(/\/$/, ""))
        .filter(Boolean);
    if (process.env.RENDER_EXTERNAL_URL) {
        const renderOrigin = process.env.RENDER_EXTERNAL_URL.trim().replace(
            /\/$/,
            ""
        );
        if (renderOrigin && !configured.includes(renderOrigin)) {
            configured.push(renderOrigin);
        }
    }
    return configured;
};

/**
 * Protects cookie-authenticated mutating routes against browser-initiated CSRF:
 * - Blocks requests marked `Sec-Fetch-Site: cross-site` unless the Origin is explicitly allowlisted.
 * - Verifies any `Origin` (or `Referer` origin) header matches the allowed frontend origins.
 */
export const csrfOriginGuard = (req, res, next) => {
    if (!MUTATING_METHODS.has(req.method)) {
        return next();
    }

    const allowedOrigins = getAllowedOrigins();
    const requestOrigin = req.get("origin")?.replace(/\/$/, "");
    const secFetchSite = req.get("sec-fetch-site");

    if (requestOrigin) {
        const host = req.get("host");
        const isSameOrigin =
            secFetchSite === "same-origin" ||
            (host && requestOrigin === `${req.protocol}://${host}`);
        if (!isSameOrigin && !allowedOrigins.includes(requestOrigin)) {
            return res.status(403).json({
                success: false,
                message: "Cross-origin request blocked",
            });
        }
        return next();
    }

    const referer = req.get("referer");
    if (referer) {
        try {
            const refererOrigin = new URL(referer).origin;
            if (!allowedOrigins.includes(refererOrigin)) {
                return res.status(403).json({
                    success: false,
                    message: "Cross-origin referer blocked",
                });
            }
        } catch {
            return res.status(403).json({
                success: false,
                message: "Invalid referer header",
            });
        }
    }

    if (secFetchSite === "cross-site") {
        return res.status(403).json({
            success: false,
            message: "Cross-site request blocked",
        });
    }

    return next();
};
