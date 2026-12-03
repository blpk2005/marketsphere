import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { Readable } from "node:stream";

import app from "../src/app.js";
import {
    AppError,
    assertValidObjectId,
    createError,
} from "../src/utils/appError.js";
import {
    errorMiddleware,
    notFoundMiddleware,
} from "../src/middleware/error.middleware.js";

const createMockRes = () => {
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
    return res;
};

/**
 * Invokes the Express app in-memory without opening a TCP socket.
 */
const invokeApp = ({ method = "GET", url = "/", body = undefined, headers = {} }) =>
    new Promise((resolve, reject) => {
        const rawBody =
            body === undefined
                ? null
                : typeof body === "string"
                    ? body
                    : JSON.stringify(body);

        const req = Readable.from(rawBody ? [Buffer.from(rawBody)] : []);
        req.method = method;
        req.url = url;
        req.originalUrl = url;
        req.headers = {
            ...(rawBody
                ? {
                    "content-type": "application/json",
                    "content-length": String(Buffer.byteLength(rawBody)),
                }
                : {}),
            ...headers,
        };
        req.socket = { remoteAddress: "127.0.0.1" };
        req.connection = req.socket;

        const chunks = [];
        const resHeaders = {};
        const res = new EventEmitter();
        res.statusCode = 200;
        res.locals = {};
        res.setHeader = (name, value) => {
            resHeaders[name.toLowerCase()] = value;
        };
        res.getHeader = (name) => resHeaders[name.toLowerCase()];
        res.removeHeader = (name) => {
            delete resHeaders[name.toLowerCase()];
        };
        res.getHeaders = () => resHeaders;
        res.writeHead = (statusCode, headersObj = {}) => {
            res.statusCode = statusCode;
            for (const [k, v] of Object.entries(headersObj)) {
                resHeaders[k.toLowerCase()] = v;
            }
            return res;
        };
        res.write = (chunk) => {
            if (chunk) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            return true;
        };
        res.end = (chunk) => {
            if (chunk) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            const text = Buffer.concat(chunks).toString("utf8");
            let json = null;
            try {
                json = text ? JSON.parse(text) : null;
            } catch {
                json = null;
            }
            res.emit("finish");
            resolve({ status: res.statusCode, headers: resHeaders, text, json });
        };

        app(req, res, (err) => {
            if (err) reject(err);
        });
    });

describe("appError utilities", () => {
    it("sets both status and statusCode on AppError", () => {
        const err = createError("Conflict", 409, { field: "slug" });
        assert.ok(err instanceof AppError);
        assert.equal(err.status, 409);
        assert.equal(err.statusCode, 409);
        assert.deepEqual(err.details, { field: "slug" });
    });

    it("throws 400 AppError for invalid ObjectId", () => {
        assert.throws(
            () => assertValidObjectId("not-an-object-id", "product ID"),
            (err) => err.status === 400 && err.message === "Invalid product ID"
        );
    });
});

describe("errorMiddleware and notFoundMiddleware", () => {
    it("respects err.statusCode when err.status is absent", () => {
        const res = createMockRes();
        const err = new Error("Order item not found");
        err.statusCode = 404;

        errorMiddleware(err, {}, res, () => { });

        assert.equal(res.statusCode, 404);
        assert.deepEqual(res.body, {
            success: false,
            message: "Order item not found",
        });
    });

    it("normalizes Mongoose CastError, ValidationError, and 11000 errors", () => {
        const castRes = createMockRes();
        errorMiddleware(
            { name: "CastError", path: "_id" },
            {},
            castRes,
            () => { }
        );
        assert.equal(castRes.statusCode, 400);
        assert.equal(castRes.body.message, "Invalid _id");

        const valRes = createMockRes();
        errorMiddleware(
            {
                name: "ValidationError",
                errors: { name: { message: "Name is required" } },
            },
            {},
            valRes,
            () => { }
        );
        assert.equal(valRes.statusCode, 400);
        assert.deepEqual(valRes.body.errors, { name: "Name is required" });

        const dupRes = createMockRes();
        errorMiddleware({ code: 11000 }, {}, dupRes, () => { });
        assert.equal(dupRes.statusCode, 409);
    });

    it("returns 404 JSON from notFoundMiddleware", () => {
        const res = createMockRes();
        notFoundMiddleware(
            { method: "GET", originalUrl: "/api/unknown" },
            res
        );
        assert.equal(res.statusCode, 404);
        assert.equal(res.body.success, false);
    });
});

describe("Express app route wiring", () => {
    it("serves /api/health, /api/analytics/events validation, protected routes, malformed JSON, and 404", async () => {
        const healthRes = await invokeApp({ method: "GET", url: "/api/health" });
        assert.equal(healthRes.status, 200);
        assert.equal(healthRes.json.success, true);

        const analyticsRes = await invokeApp({
            method: "POST",
            url: "/api/analytics/events",
            body: { eventType: "invalid" },
        });
        assert.equal(analyticsRes.status, 400);
        assert.equal(analyticsRes.json.success, false);

        const sellerAnalyticsRes = await invokeApp({
            method: "GET",
            url: "/api/seller/analytics",
        });
        assert.equal(sellerAnalyticsRes.status, 401);

        const adminSellersRes = await invokeApp({
            method: "GET",
            url: "/api/admin/sellers",
        });
        assert.equal(adminSellersRes.status, 401);

        const badJsonRes = await invokeApp({
            method: "POST",
            url: "/api/analytics/events",
            body: "{bad json",
        });
        assert.equal(badJsonRes.status, 400);
        assert.equal(badJsonRes.json.message, "Invalid JSON request body");

        const notFoundRes = await invokeApp({
            method: "GET",
            url: "/api/does-not-exist",
        });
        assert.equal(notFoundRes.status, 404);
        assert.equal(notFoundRes.json.success, false);
    });
});
