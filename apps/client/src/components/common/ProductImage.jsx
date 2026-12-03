import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "../../lib/utils.js";

export function ProductImage({
    src,
    alt = "Product image",
    className = "",
    containerClassName = "",
}) {
    const [failedSrc, setFailedSrc] = useState(null);
    const showFallback = !src || failedSrc === src;

    if (showFallback) {
        return (
            <div
                className={cn(
                    "flex items-center justify-center bg-slate-100 text-slate-400",
                    containerClassName,
                    className
                )}
            >
                <Package className="h-10 w-10" aria-hidden="true" />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailedSrc(src)}
            className={cn("object-cover", className)}
        />
    );
}
