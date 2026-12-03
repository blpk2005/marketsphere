import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useToggleWishlist, useWishlist } from "./useWishlist.js";
import { useAddToCart } from "../cart/useCart.js";
import { formatCurrency } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { ProductCardSkeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function WishlistPage() {
    useDocumentTitle("Saved Wishlist");
    const { data: wishlist, isLoading, isError, error, refetch } = useWishlist();
    const toggleWishlist = useToggleWishlist();
    const addToCart = useAddToCart();

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <ProductCardSkeleton key={idx} />
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <ErrorState
                    title="Unable to load wishlist"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            </div>
        );
    }

    const products = wishlist?.products || [];

    const handleMoveToCart = async (product, variant) => {
        if (!variant || (variant.stock || 0) <= 0) {
            toast.error("No in-stock variant available for this product");
            return;
        }
        try {
            await addToCart.mutateAsync({
                productId: product._id,
                variantId: variant._id,
                quantity: 1,
            });
            toggleWishlist.mutate({
                productId: product._id,
                isWishlisted: true,
            });
        } catch {
            // Error toast handled by useAddToCart
        }
    };

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 border-b border-slate-200 pb-4">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    My Wishlist
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    {products.length}{" "}
                    {products.length === 1 ? "saved item" : "saved items"}
                </p>
            </div>

            {products.length === 0 ? (
                <EmptyState
                    icon={Heart}
                    title="Your wishlist is empty"
                    description="Tap the heart icon on any product to save it here for later."
                    action={
                        <Link to="/products">
                            <Button>Explore Marketplace</Button>
                        </Link>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {products.map((product) => {
                        const activeVariants = (product.variants || []).filter(
                            (v) => v.isActive !== false
                        );
                        const inStockVariant = activeVariants.find(
                            (v) => (v.stock || 0) > 0
                        );
                        const displayVariant =
                            inStockVariant || activeVariants[0] || product.variants?.[0];
                        const price = displayVariant?.price ?? 0;

                        return (
                            <article
                                key={product._id}
                                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                            >
                                <Link
                                    to={`/products/${product._id}`}
                                    className="relative aspect-4/3 overflow-hidden bg-slate-100"
                                >
                                    <ProductImage
                                        src={product.images?.[0]?.url}
                                        alt={product.name}
                                        className="h-full w-full"
                                    />
                                    {!inStockVariant && (
                                        <div className="absolute left-2.5 top-2.5">
                                            <Badge variant="neutral">
                                                Out of stock
                                            </Badge>
                                        </div>
                                    )}
                                </Link>

                                <div className="flex flex-1 flex-col p-4">
                                    {product.seller?.storeName && (
                                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                            <StoreLogo
                                                logo={product.seller.logo}
                                                storeName={
                                                    product.seller.storeName
                                                }
                                                size="xs"
                                            />
                                            <span className="truncate">
                                                {product.seller.storeName}
                                            </span>
                                        </span>
                                    )}
                                    <Link
                                        to={`/products/${product._id}`}
                                        className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-blue-600"
                                    >
                                        {product.name}
                                    </Link>
                                    <p className="mt-2 text-base font-bold text-slate-900">
                                        {formatCurrency(price)}
                                    </p>

                                    <div className="mt-auto flex items-center gap-2 pt-4">
                                        <Button
                                            size="sm"
                                            className="flex-1"
                                            disabled={
                                                !inStockVariant ||
                                                addToCart.isPending
                                            }
                                            onClick={() =>
                                                handleMoveToCart(
                                                    product,
                                                    inStockVariant
                                                )
                                            }
                                        >
                                            <ShoppingCart
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            Move to Cart
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="outline"
                                            aria-label={`Remove ${product.name} from wishlist`}
                                            disabled={toggleWishlist.isPending}
                                            onClick={() =>
                                                toggleWishlist.mutate({
                                                    productId: product._id,
                                                    isWishlisted: true,
                                                })
                                            }
                                        >
                                            <Trash2
                                                className="h-4 w-4 text-red-600"
                                                aria-hidden="true"
                                            />
                                        </Button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
