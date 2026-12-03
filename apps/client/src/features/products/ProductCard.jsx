import { Link, useNavigate } from "react-router-dom";
import { Heart, Store } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { useAnalytics } from "../../hooks/useAnalytics.js";
import { useToggleWishlist, useWishlist } from "../wishlist/useWishlist.js";
import { formatCurrency } from "../../lib/utils.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function ProductCard({ product }) {
    const { isAuthenticated, role } = useAuth();
    const { track } = useAnalytics();
    const navigate = useNavigate();
    const { data: wishlist } = useWishlist();
    const toggleWishlist = useToggleWishlist();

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
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-150 hover:border-slate-300 hover:shadow-md">
            <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
                <Link
                    to={`/products/${product._id}`}
                    onClick={handleProductNavigate}
                    className="block h-full w-full"
                >
                    <ProductImage
                        src={product.images?.[0]?.url}
                        alt={product.images?.[0]?.alt || product.name}
                        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                    />
                </Link>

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
                        <span className="inline-flex shrink-0 items-center gap-1 truncate text-slate-500">
                            <Store className="h-3 w-3" aria-hidden="true" />
                            {product.seller.storeName}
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
