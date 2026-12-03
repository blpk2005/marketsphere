import { Link, Navigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { SellerStatusBanner } from "../../components/common/SellerStatusBanner.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";
import { PageLoader } from "../../components/feedback/Skeleton.jsx";

export function SellerPendingPage() {
    useDocumentTitle("Seller Application Status");
    const { sellerProfile, role, isLoading, refreshAuth } = useAuth();

    if (isLoading) {
        return <PageLoader label="Checking seller application status..." />;
    }

    if (role === "admin") {
        return <Navigate to="/admin" replace />;
    }

    if (!sellerProfile) {
        return <Navigate to="/seller/apply" replace />;
    }

    if (role === "seller" && sellerProfile.status === "approved") {
        return <Navigate to="/seller/dashboard" replace />;
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Seller Application Status
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Seller management tools unlock once your store is approved by
                    an administrator.
                </p>
            </div>

            <SellerStatusBanner sellerProfile={sellerProfile} />

            <Card>
                <CardContent className="space-y-4 p-6">
                    <dl className="grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-medium text-slate-500">
                                Store Name
                            </dt>
                            <dd className="mt-0.5 font-semibold text-slate-900">
                                {sellerProfile.storeName}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-slate-500">
                                Store Slug
                            </dt>
                            <dd className="mt-0.5 font-mono text-slate-700">
                                {sellerProfile.slug}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-slate-500">
                                Contact Email
                            </dt>
                            <dd className="mt-0.5 text-slate-700">
                                {sellerProfile.contactEmail || "—"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-slate-500">
                                Contact Phone
                            </dt>
                            <dd className="mt-0.5 text-slate-700">
                                {sellerProfile.phone || "—"}
                            </dd>
                        </div>
                    </dl>

                    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void refreshAuth()}
                        >
                            <RefreshCw className="h-4 w-4" aria-hidden="true" />
                            Refresh Status
                        </Button>

                        {sellerProfile.status === "rejected" && (
                            <Link to="/seller/apply">
                                <Button size="sm">Update &amp; Re-apply</Button>
                            </Link>
                        )}

                        <Link to="/">
                            <Button variant="ghost" size="sm">
                                Back to Marketplace
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
