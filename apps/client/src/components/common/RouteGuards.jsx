import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { PageLoader } from "../feedback/Skeleton.jsx";

export function ProtectedRoute() {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <PageLoader label="Verifying your session..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
}

export function RoleRoute({ allowedRoles = [] }) {
    const { isAuthenticated, isLoading, role } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <PageLoader label="Checking permissions..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!allowedRoles.includes(role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}

export function GuestOnlyRoute() {
    const { isAuthenticated, isLoading, role } = useAuth();

    if (isLoading) {
        return <PageLoader label="Loading..." />;
    }

    if (isAuthenticated) {
        if (role === "admin") return <Navigate to="/admin" replace />;
        if (role === "seller") return <Navigate to="/seller" replace />;
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
