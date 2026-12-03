import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { useAnalytics } from "../../hooks/useAnalytics.js";
import { useToggleWishlist, useWishlist } from "../wishlist/useWishlist.js";
import {
    formatCurrency,
    getAnalyticsSessionId,
} from "../../lib/utils.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function ProductCard({ product }) {
    const { isAuthenticated, role } = useAuth();
    const { track } = useAnalytics();
    const navigate = useNavigate();
    const { data: wishlist } = useWishlist();
    const toggleWishlist = useToggleWishlist();
    const [imageIdx, setImageIdx] = useState(0);
    const cardRef = useRef(null);
    const impressionSentRef = useRef(false);

    useEffect(() => {
        if (!product?._id || impressionSentRef.current) return undefined;

        const sendImpression = () => {
            if (impressionSentRef.current) return;
            impressionSentRef.current = true;
            const sessionId = getAnalyticsSessionId();
            track({
                eventType: "product_impression",
                productId: product._id,
                idempotencyKey: `impression:${sessionId}:${product._id}`,
            });
        };

        if (typeof IntersectionObserver === "undefined" || !cardRef.current) {
            sendImpression();
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    sendImpression();
                    observer.disconnect();
                }
            },
            { threshold: 0.25 }
        );

        observer.observe(cardRef.current);
        return () => observer.disconnect();
    }, [product?._id, track]);

    const images = product.images || [];
    const safeImageIdx =
        images.length > 0 ? imageIdx % images.length : 0;
    const currentImage = images[safeImageIdx];

    const activeVariants = (product.variants || []).filter(
        (v) => v.isActive !== false
    );
    const primaryVariant =
        activeVariants.reduce((lowest, current) => {
            if (!lowest) return current;
            return current.price < lowest.price ? current : lowest;
        }, null) || product.variants?.[0];

    const totalStock = activeVariants.reduce(
        (sum, v) => sum + (v.stock || 0),
        0
    );
    const isPurchasable =
        product.status === "active" &&
        activeVariants.length > 0 &&
        totalStock > 0;

    const price = primaryVariant?.price ?? 0;
    const compareAtPrice = primaryVariant?.compareAtPrice;
    const hasDiscount =
        Number.isFinite(compareAtPrice) && compareAtPrice > price && price > 0;
    const discountPercent = hasDiscount
        ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
        : 0;

    const isWishlisted = Boolean(
        wishlist?.products?.some(
            (item) => String(item._id) === String(product._id)
        )
    );

    const handleWishlistClick = (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!isAuthenticated) {
            toast.info("Please sign in to save items to your wishlist");
            navigate("/login");
            return;
        }

        if (role !== "buyer") {
            toast.info("Only buyer accounts can maintain a wishlist");
            return;
        }

        toggleWishlist.mutate({
            productId: product._id,
            isWishlisted,
            product,
        });
    };

    const handleProductNavigate = () => {
        track({ eventType: "product_click", productId: product._id });
    };

    return (
        <article
            ref={cardRef}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-150 hover:border-slate-300 hover:shadow-md"
        >
            <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
                <Link
                    to={`/products/${product._id}`}
                    onClick={handleProductNavigate}
                    className="block h-full w-full"
                >
                    <ProductImage
                        src={currentImage?.url}
                        alt={currentImage?.alt || product.name}
                        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                    />
                </Link>

                {images.length > 1 && (
                    <>
                        <div className="pointer-events-none absolute inset-x-2 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setImageIdx(
                                        (prev) =>
                                            (prev - 1 + images.length) %
                                            images.length
                                    );
                                }}
                                aria-label={`Previous image of ${product.name}`}
                                className="pointer-events-auto flex h-7 w-7 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm hover:bg-white hover:text-blue-600"
                            >
                                <ChevronLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setImageIdx(
                                        (prev) => (prev + 1) % images.length
                                    );
                                }}
                                aria-label={`Next image of ${product.name}`}
                                className="pointer-events-auto flex h-7 w-7 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm hover:bg-white hover:text-blue-600"
                            >
                                <ChevronRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                        <span className="pointer-events-none absolute bottom-2 right-2.5 rounded-full bg-slate-900/70 px-2 py-0.5 text-[10px] font-semibold text-white">
                            {safeImageIdx + 1}/{images.length}
                        </span>
                    </>
                )}

                <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                    {hasDiscount && discountPercent > 0 && (
                        <Badge variant="danger">-{discountPercent}%</Badge>
                    )}
                    {!isPurchasable && (
                        <Badge variant="neutral">Out of stock</Badge>
                    )}
                    {isPurchasable && totalStock <= 5 && (
                        <Badge variant="warning">Only {totalStock} left</Badge>
                    )}
                </div>

                {(!isAuthenticated || role === "buyer") && (
                    <button
                        type="button"
                        onClick={handleWishlistClick}
                        disabled={toggleWishlist.isPending}
                        aria-label={
                            isWishlisted
                                ? `Remove ${product.name} from wishlist`
                                : `Add ${product.name} to wishlist`
                        }
                        aria-pressed={isWishlisted}
                        className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition-colors ${
                            isWishlisted
                                ? "border-red-200 bg-red-50 text-red-600"
                                : "border-slate-200 bg-white/95 text-slate-600 hover:text-red-600"
                        }`}
                    >
                        <Heart
                            className={`h-4 w-4 ${
                                isWishlisted ? "fill-current" : ""
                            }`}
                            aria-hidden="true"
                        />
                    </button>
                )}
            </div>

            <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate font-medium">
                        {product.brand || product.category?.name || "Marketplace"}
                    </span>
                    {product.seller?.storeName && (
                        <span className="inline-flex min-w-0 shrink-0 items-center gap-1.5 text-slate-500">
                            <StoreLogo
                                logo={product.seller.logo}
                                storeName={product.seller.storeName}
                                size="xs"
                            />
                            <span className="truncate">
                                {product.seller.storeName}
                            </span>
                        </span>
                    )}
                </div>

                <Link
                    to={`/products/${product._id}`}
                    onClick={handleProductNavigate}
                    className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-blue-600"
                >
                    {product.name}
                </Link>

                <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                    <div>
                        <p className="text-base font-bold text-slate-900">
                            {formatCurrency(price)}
                        </p>
                        {hasDiscount && (
                            <p className="text-xs text-slate-400 line-through">
                                {formatCurrency(compareAtPrice)}
                            </p>
                        )}
                    </div>

                    <Link
                        to={`/products/${product._id}`}
                        onClick={handleProductNavigate}
                    >
                        <Button
                            size="sm"
                            variant={isPurchasable ? "outline" : "ghost"}
                        >
                            View
                        </Button>
                    </Link>
                </div>
            </div>
        </article>
    );
}
