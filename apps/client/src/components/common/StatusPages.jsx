import { Link } from "react-router-dom";
import { ShieldAlert, Compass } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { Button } from "../ui/Button.jsx";

export function UnauthorizedPage() {
    useDocumentTitle("Access Denied");

    return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <ShieldAlert className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-slate-900">
                You do not have permission to view this page
            </h1>
            <p className="mt-2 max-w-md text-sm text-slate-500">
                This section is restricted to a different account role. Return
                to the marketplace or sign in with an authorized account.
            </p>
            <div className="mt-6 flex items-center gap-3">
                <Link to="/">
                    <Button>Back to Marketplace</Button>
                </Link>
            </div>
        </div>
    );
}

export function NotFoundPage() {
    useDocumentTitle("Page Not Found");

    return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                <Compass className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-slate-900">
                Page not found
            </h1>
            <p className="mt-2 max-w-md text-sm text-slate-500">
                The page you requested does not exist or may have been moved.
            </p>
            <div className="mt-6 flex items-center gap-3">
                <Link to="/">
                    <Button>Back to Home</Button>
                </Link>
                <Link to="/products">
                    <Button variant="outline">Browse Products</Button>
                </Link>
            </div>
        </div>
    );
}
