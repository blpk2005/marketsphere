import { Info, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../../components/ui/Card.jsx";

export function AdminSettingsPage() {
    useDocumentTitle("Admin Settings");
    const { user, role } = useAuth();

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Admin Settings
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Administrator session details and platform security posture
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        Administrator Account
                    </CardTitle>
                    <CardDescription>
                        Active session loaded from <code>/api/auth/me</code>
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 text-sm sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Name
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {user?.name || "—"}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Email
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {user?.email || "—"}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Role
                        </p>
                        <div className="mt-1">
                            <StatusBadge status={role} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ShieldCheck
                            className="h-4 w-4 text-emerald-600"
                            aria-hidden="true"
                        />
                        Security &amp; Authorization
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-600">
                    <p>
                        Authentication uses HttpOnly JWT cookies verified on the
                        server for every <code>/api/admin/*</code> request.
                    </p>
                    <p>
                        All seller approvals, product moderation decisions,
                        category writes, and user status changes are enforced by
                        backend middleware (<code>protect</code> +{" "}
                        <code>authorize(&quot;admin&quot;)</code>).
                    </p>
                </CardContent>
            </Card>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Global marketplace configuration and admin profile editing
                    endpoints are not exposed by the backend.
                </p>
            </div>
        </div>
    );
}
