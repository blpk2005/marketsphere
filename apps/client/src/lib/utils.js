export const cn = (...classes) => classes.filter(Boolean).join(" ");

export const formatCurrency = (amount) => {
    const value = Number(amount);
    if (!Number.isFinite(value)) return "₹0";
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(value);
};

export const formatNumber = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "0";
    return new Intl.NumberFormat("en-IN").format(num);
};

export const formatDate = (isoString, options = {}) => {
    if (!isoString) return "—";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        ...options,
    }).format(date);
};

export const createIdempotencyKey = () => {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `ms-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const SESSION_STORAGE_KEY = "marketsphere_analytics_sid";

export const getAnalyticsSessionId = () => {
    try {
        let sid = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (!sid) {
            sid = createIdempotencyKey();
            window.sessionStorage.setItem(SESSION_STORAGE_KEY, sid);
        }
        return sid;
    } catch {
        return createIdempotencyKey();
    }
};

export const getDefaultRoleHome = (role) => {
    if (role === "admin") return "/admin";
    if (role === "seller") return "/seller";
    return "/";
};

export const getPostLoginPath = (role, fromLocation) => {
    const defaultHome = getDefaultRoleHome(role);
    const pathname =
        typeof fromLocation === "string"
            ? fromLocation
            : fromLocation?.pathname;

    if (
        !pathname ||
        pathname === "/login" ||
        pathname === "/register" ||
        pathname === "/forgot-password" ||
        pathname === "/reset-password" ||
        pathname === "/unauthorized"
    ) {
        return defaultHome;
    }

    const isBuyerOnly =
        pathname === "/cart" ||
        pathname === "/wishlist" ||
        pathname === "/checkout" ||
        pathname === "/orders" ||
        pathname.startsWith("/orders/");
    if (isBuyerOnly && role !== "buyer") {
        return defaultHome;
    }

    const isAdminOnly =
        pathname === "/admin" || pathname.startsWith("/admin/");
    if (isAdminOnly && role !== "admin") {
        return defaultHome;
    }

    const isSellerApplicantRoute =
        pathname === "/seller/apply" || pathname === "/seller/pending";
    const isSellerOnly =
        !isSellerApplicantRoute &&
        (pathname === "/seller" || pathname.startsWith("/seller/"));
    if (isSellerOnly && role !== "seller") {
        return defaultHome;
    }

    const search =
        typeof fromLocation === "object" && fromLocation?.search
            ? fromLocation.search
            : "";
    return `${pathname}${search}`;
};
