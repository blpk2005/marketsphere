import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { cn } from "../../lib/utils.js";

export function Logo({ to = "/", variant = "dark", className = "" }) {
    return (
        <Link
            to={to}
            className={cn(
                "inline-flex items-center gap-2.5 font-bold tracking-tight",
                variant === "light" ? "text-white" : "text-slate-900",
                className
            )}
        >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg">
                Market<span className="text-blue-600">Sphere</span>
            </span>
        </Link>
    );
}
