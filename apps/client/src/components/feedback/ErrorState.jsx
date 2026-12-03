import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "../ui/Button.jsx";

export function ErrorState({
    title = "Unable to load data",
    message = "Something went wrong while fetching this content.",
    onRetry = null,
}) {
    return (
        <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/50 px-6 py-10 text-center"
        >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-base font-semibold text-slate-900">
                {title}
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-600">{message}</p>
            {onRetry && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onRetry}
                    className="mt-4"
                >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Try again
                </Button>
            )}
        </div>
    );
}
