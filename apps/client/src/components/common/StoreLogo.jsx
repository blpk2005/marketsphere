import { useState } from "react";
import { Store } from "lucide-react";
import { cn } from "../../lib/utils.js";

const SIZE_CLASSES = {
    xs: "h-4 w-4 rounded-sm text-[9px]",
    sm: "h-6 w-6 rounded-md text-[11px]",
    md: "h-9 w-9 rounded-lg text-xs",
    lg: "h-12 w-12 rounded-xl text-base",
};

export function StoreLogo({
    logo,
    storeName = "Store",
    size = "md",
    className = "",
}) {
    const [failedSrc, setFailedSrc] = useState(null);
    const hasLogo = Boolean(logo) && failedSrc !== logo;
    const sizeClasses = SIZE_CLASSES[size] || SIZE_CLASSES.md;
    const initial = storeName?.trim()?.charAt(0)?.toUpperCase();

    if (hasLogo) {
        return (
            <img
                src={logo}
                alt={`${storeName || "Store"} logo`}
                loading="lazy"
                onError={() => setFailedSrc(logo)}
                className={cn(
                    "shrink-0 border border-slate-200 bg-white object-cover",
                    sizeClasses,
                    className
                )}
            />
        );
    }

    return (
        <div
            aria-hidden="true"
            className={cn(
                "flex shrink-0 items-center justify-center bg-slate-900 font-bold text-white",
                sizeClasses,
                className
            )}
        >
            {initial || (
                <Store
                    className={size === "xs" ? "h-2.5 w-2.5" : "h-4 w-4"}
                    aria-hidden="true"
                />
            )}
        </div>
    );
}
