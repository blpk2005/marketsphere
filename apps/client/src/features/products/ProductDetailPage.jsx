import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
    Check,
    ChevronLeft,
    ChevronRight,
    Eye,
    Heart,
    Minus,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAnalytics } from "../../hooks/useAnalytics.js";
import { useProduct } from "./useProducts.js";
import { useAddToCart } from "../cart/useCart.js";
import { useToggleWishlist, useWishlist } from "../wishlist/useWishlist.js";
import {
    formatCurrency,
    formatNumber,
    getAnalyticsSessionId,
} from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function ProductDetailPage({ bySlug = false }) {
    const { id, slug } = useParams();
    const lookupKey = bySlug ? slug : id;

    const { isAuthenticated, role } = useAuth();
    const { track } = useAnalytics();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        data: product,
        isLoading,
        isError,
        error,
        refetch,
    } = useProduct(lookupKey, { bySlug });

    useDocumentTitle(product?.name || "Product Details");

    const addToCart = useAddToCart();
    const { data: wishlist } = useWishlist();
    const toggleWishlist = useToggleWishlist();

    const [selectedImageIdx, setSelectedImageIdx] = useState(0);
    const [selectedVariantId, setSelectedVariantId] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [buyingNow, setBuyingNow] = useState(false);
    const trackedViewProductRef = useRef(null);

    useEffect(() => {
        setSelectedImageIdx(0);
        setSelectedVariantId(null);
        setQuantity(1);
    }, [lookupKey]);

    // Track product_view once per session per product so page refreshes don't inflate views
    useEffect(() => {
        if (product?._id && trackedViewProductRef.current !== product._id) {
            trackedViewProductRef.current = product._id;
            const sessionId = getAnalyticsSessionId();
            track({
                eventType: "product_view",
                productId: product._id,
                idempotencyKey: `view:${sessionId}:${product._id}`,
            });
        }
    }, [product?._id, track]);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-6">
                        <Skeleton className="aspect-square w-full rounded-2xl" />
                        <div className="grid grid-cols-4 gap-3">
                            {Array.from({ length: 4 }).map((_, idx) => (
                                <Skeleton key={idx} className="h-20 rounded-xl" />
                            ))}
                        </div>
                    </div>
                    <div className="space-y-4 lg:col-span-6">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-8 w-3/4" />
                        <Skeleton className="h-7 w-40" />
                        <Skeleton className="h-32 w-full rounded-xl" />
                        <Skeleton className="h-12 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <ErrorState
                    title="Product unavailable"
                    message={getApiErrorMessage(
                        error,
                        "This product could not be found or is no longer active."
                    )}
                    onRetry={refetch}
                />
                <div className="mt-6 text-center">
                    <Link to="/products">
                        <Button variant="outline">Back to Catalogue</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const variants = product.variants || [];
    const activeVariants = variants.filter((v) => v.isActive !== false);
    const selectedVariant =
        variants.find((v) => String(v._id) === String(selectedVariantId)) ||
        activeVariants.find((v) => (v.stock || 0) > 0) ||
        activeVariants[0] ||
        variants[0];

    const isVariantAvailable =
        product.status === "active" &&
        Boolean(selectedVariant) &&
        selectedVariant.isActive !== false &&
        (selectedVariant.stock || 0) > 0;

    const maxStock = selectedVariant?.stock || 0;
    const safeQuantity =
        maxStock > 0 ? Math.min(Math.max(1, quantity), maxStock) : 0;

    const images = product.images || [];
    const safeImageIdx =
        images.length > 0 ? Math.min(selectedImageIdx, images.length - 1) : 0;
    const activeImage = images[safeImageIdx] || images[0];

    const goToPrevImage = () => {
        if (images.length <= 1) return;
        setSelectedImageIdx(
            (prev) => (prev - 1 + images.length) % images.length
        );
    };

    const goToNextImage = () => {
        if (images.length <= 1) return;
        setSelectedImageIdx((prev) => (prev + 1) % images.length);
    };

    const price = selectedVariant?.price ?? 0;
    const compareAtPrice = selectedVariant?.compareAtPrice;
    const hasDiscount =
        Number.isFinite(compareAtPrice) && compareAtPrice > price && price > 0;
    const discountPercent = hasDiscount
        ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
        : 0;

    const specifications = Object.entries(product.specifications || {});
    const variantAttributes = Object.entries(
        selectedVariant?.attributes || {}
    );

    const isWishlisted = Boolean(
        wishlist?.products?.some(
            (item) => String(item._id) === String(product._id)
        )
    );

    const handleSelectVariant = (variant) => {
        setSelectedVariantId(variant._id);
        setQuantity(variant.stock > 0 ? 1 : 0);
    };

    const handleAddToCart = () => {
        if (!isAuthenticated) {
            toast.info("Please sign in to add items to your cart");
            navigate("/login", { state: { from: location } });
            return;
        }
        if (role !== "buyer") {
            toast.error("Only buyer accounts can add items to the cart");
            return;
        }
        if (!isVariantAvailable || safeQuantity < 1) {
            toast.error("This variant is currently out of stock");
            return;
        }

        addToCart.mutate({
            productId: product._id,
            variantId: selectedVariant._id,
            quantity: safeQuantity,
        });
    };

    const handleBuyNow = async () => {
        if (!isAuthenticated) {
            toast.info("Please sign in to continue to checkout");
            navigate("/login", { state: { from: location } });
            return;
        }
        if (role !== "buyer") {
            toast.error("Only buyer accounts can purchase items");
            return;
        }
        if (!isVariantAvailable || safeQuantity < 1) {
            toast.error("This variant is currently out of stock");
            return;
        }

        setBuyingNow(true);
        try {
            await addToCart.mutateAsync({
                productId: product._id,
                variantId: selectedVariant._id,
                quantity: safeQuantity,
            });
            navigate("/checkout");
        } finally {
            setBuyingNow(false);
        }
    };

    const handleWishlistToggle = () => {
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

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-500">
                <ol className="flex flex-wrap items-center gap-2">
                    <li>
                        <Link to="/" className="hover:text-slate-900">
                            Home
                        </Link>
                    </li>
                    <li aria-hidden="true">/</li>
                    <li>
                        <Link to="/products" className="hover:text-slate-900">
                            Products
                        </Link>
                    </li>
                    {product.category && (
                        <>
                            <li aria-hidden="true">/</li>
                            <li>
                                <Link
                                    to={`/products?category=${product.category._id}`}
                                    className="hover:text-slate-900"
                                >
                                    {product.category.name}
                                </Link>
                            </li>
                        </>
                    )}
                    <li aria-hidden="true">/</li>
                    <li className="truncate font-medium text-slate-900">
                        {product.name}
                    </li>
                </ol>
            </nav>

            <div className="grid gap-10 lg:grid-cols-12">
                {/* Image Gallery */}
                <section
                    aria-roledescription="carousel"
                    aria-label={`${product.name} product images`}
                    onKeyDown={(e) => {
                        if (images.length <= 1) return;
                        if (e.key === "ArrowLeft") {
                            e.preventDefault();
                            goToPrevImage();
                        } else if (e.key === "ArrowRight") {
                            e.preventDefault();
                            goToNextImage();
                        }
                    }}
                    className="space-y-4 lg:col-span-6"
                >
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        {images.length > 1 && (
                            <div className="pointer-events-none absolute inset-x-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between">
                                <button
                                    type="button"
                                    onClick={goToPrevImage}
                                    aria-label="Previous product image"
                                    className="pointer-events-auto flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-slate-300 bg-white/95 text-slate-800 shadow-md transition-colors hover:bg-white hover:text-blue-600"
                                >
                                    <ChevronLeft
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </button>
                                <button
                                    type="button"
                                    onClick={goToNextImage}
                                    aria-label="Next product image"
                                    className="pointer-events-auto flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-slate-300 bg-white/95 text-slate-800 shadow-md transition-colors hover:bg-white hover:text-blue-600"
                                >
                                    <ChevronRight
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </button>
                            </div>
                        )}

                        <div
                            role="group"
                            aria-roledescription="slide"
                            aria-label={`${safeImageIdx + 1} of ${Math.max(1, images.length)}`}
                        >
                            <ProductImage
                                src={activeImage?.url}
                                alt={activeImage?.alt || product.name}
                                className="aspect-square w-full"
                            />
                        </div>

                        {images.length > 1 && (
                            <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white">
                                {safeImageIdx + 1} / {images.length}
                            </span>
                        )}
                    </div>

                    {images.length > 1 && (
                        <p
                            className="visually-hidden"
                            role="status"
                            aria-live="polite"
                        >
                            Showing image {safeImageIdx + 1} of {images.length}
                        </p>
                    )}

                    {images.length > 1 && (
                        <nav
                            aria-label="Choose a product image"
                            className="grid grid-cols-5 gap-3"
                        >
                            {images.map((img, idx) => (
                                <button
                                    key={`${img.url}-${idx}`}
                                    type="button"
                                    onClick={() => setSelectedImageIdx(idx)}
                                    aria-label={`View product image ${idx + 1} of ${images.length}`}
                                    aria-current={
                                        safeImageIdx === idx ? "true" : undefined
                                    }
                                    className={`overflow-hidden rounded-xl border-2 transition-all ${
                                        safeImageIdx === idx
                                            ? "border-blue-600 ring-2 ring-blue-600/30"
                                            : "border-slate-200 hover:border-slate-300"
                                    }`}
                                >
                                    <ProductImage
                                        src={img.url}
                                        alt={img.alt || `${product.name} ${idx + 1}`}
                                        className="aspect-square w-full"
                                    />
                                </button>
                            ))}
                        </nav>
                    )}
                </section>

                {/* Product Purchase Details */}
                <div className="space-y-6 lg:col-span-6">
                    <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            {product.brand && (
                                <Badge variant="info">{product.brand}</Badge>
                            )}
                            {(product.categories?.length
                                ? product.categories.filter(
                                      (c) => c?.isActive !== false
                                  )
                                : product.category?.isActive !== false &&
                                    product.category?.name
                                  ? [product.category]
                                  : []
                            ).map((cat) => (
                                <Badge key={cat._id || cat.name} variant="neutral">
                                    {cat.name}
                                </Badge>
                            ))}
                            <span className="inline-flex items-center gap-1">
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                {formatNumber(product.totalViews)} views
                            </span>
                        </div>

                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            {product.name}
                        </h1>
                    </div>

                    {/* Price Block */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <div className="flex flex-wrap items-baseline gap-3">
                            <span className="text-3xl font-bold text-slate-900">
                                {formatCurrency(price)}
                            </span>
                            {hasDiscount && (
                                <>
                                    <span className="text-base text-slate-400 line-through">
                                        {formatCurrency(compareAtPrice)}
                                    </span>
                                    <Badge variant="danger">
                                        Save {discountPercent}%
                                    </Badge>
                                </>
                            )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                            <span>
                                SKU:{" "}
                                <strong className="font-mono text-slate-900">
                                    {selectedVariant?.sku || "—"}
                                </strong>
                            </span>
                            <span>
                                Availability:{" "}
                                {isVariantAvailable ? (
                                    <strong className="text-emerald-700">
                                        In Stock ({maxStock} available)
                                    </strong>
                                ) : (
                                    <strong className="text-red-600">
                                        Unavailable / Out of Stock
                                    </strong>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Variant Selector */}
                    {variants.length > 0 && (
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-slate-900">
                                    Select Variant
                                </h2>
                                {variantAttributes.length > 0 && (
                                    <span className="text-xs text-slate-500">
                                        {variantAttributes
                                            .map(([k, v]) => `${k}: ${v}`)
                                            .join(" · ")}
                                    </span>
                                )}
                            </div>
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                {variants.map((variant) => {
                                    const isSelected =
                                        String(variant._id) ===
                                        String(selectedVariant?._id);
                                    const attrs = Object.entries(
                                        variant.attributes || {}
                                    );
                                    const inactive = variant.isActive === false;
                                    const outOfStock = (variant.stock || 0) <= 0;

                                    return (
                                        <button
                                            key={variant._id}
                                            type="button"
                                            disabled={inactive}
                                            onClick={() =>
                                                handleSelectVariant(variant)
                                            }
                                            className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                                                isSelected
                                                    ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                                                    : "border-slate-200 bg-white hover:border-slate-300"
                                            } ${
                                                inactive
                                                    ? "cursor-not-allowed opacity-50"
                                                    : ""
                                            }`}
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-slate-900">
                                                    {attrs.length > 0
                                                        ? attrs
                                                              .map(
                                                                  ([k, v]) =>
                                                                      `${k}: ${v}`
                                                              )
                                                              .join(", ")
                                                        : variant.sku}
                                                </p>
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    {inactive
                                                        ? "Inactive"
                                                        : outOfStock
                                                          ? "Out of stock"
                                                          : `${variant.stock} in stock`}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-semibold text-slate-900">
                                                    {formatCurrency(variant.price)}
                                                </span>
                                                {isSelected && (
                                                    <Check
                                                        className="h-4 w-4 text-blue-600"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Quantity & Actions */}
                    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                        {!isVariantAvailable && (
                            <div
                                role="status"
                                className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800"
                            >
                                This product variant is currently out of stock or
                                unavailable for purchase.
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center rounded-xl border border-slate-300 bg-white">
                                <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    disabled={
                                        !isVariantAvailable || safeQuantity <= 1
                                    }
                                    onClick={() =>
                                        setQuantity((prev) =>
                                            Math.max(1, prev - 1)
                                        )
                                    }
                                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                                >
                                    <Minus className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <span
                                    aria-label="Selected quantity"
                                    className="w-12 text-center text-sm font-semibold text-slate-900"
                                >
                                    {safeQuantity}
                                </span>
                                <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    disabled={
                                        !isVariantAvailable ||
                                        safeQuantity >= maxStock
                                    }
                                    onClick={() =>
                                        setQuantity((prev) =>
                                            Math.min(maxStock, prev + 1)
                                        )
                                    }
                                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                                >
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>

                            <Button
                                size="lg"
                                variant="outline"
                                disabled={
                                    !isVariantAvailable ||
                                    buyingNow ||
                                    (isAuthenticated && role !== "buyer")
                                }
                                isLoading={addToCart.isPending && !buyingNow}
                                onClick={handleAddToCart}
                                className="flex-1"
                            >
                                <ShoppingCart
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                {isVariantAvailable
                                    ? "Add to Cart"
                                    : "Unavailable"}
                            </Button>

                            <Button
                                size="lg"
                                variant="amber"
                                disabled={
                                    !isVariantAvailable ||
                                    addToCart.isPending ||
                                    (isAuthenticated && role !== "buyer")
                                }
                                isLoading={buyingNow}
                                onClick={handleBuyNow}
                                className="flex-1"
                            >
                                <Zap className="h-4 w-4" aria-hidden="true" />
                                {isVariantAvailable ? "Buy Now" : "Out of Stock"}
                            </Button>

                            {(!isAuthenticated || role === "buyer") && (
                                <Button
                                    size="lg"
                                    variant="outline"
                                    isLoading={toggleWishlist.isPending}
                                    onClick={handleWishlistToggle}
                                    aria-pressed={isWishlisted}
                                >
                                    <Heart
                                        className={`h-4 w-4 ${
                                            isWishlisted
                                                ? "fill-red-600 text-red-600"
                                                : ""
                                        }`}
                                        aria-hidden="true"
                                    />
                                    {isWishlisted ? "Saved" : "Wishlist"}
                                </Button>
                            )}
                        </div>

                        {isAuthenticated && role !== "buyer" && (
                            <p className="text-xs text-slate-500">
                                Signed in as <strong>{role}</strong>. Switch to
                                a buyer account to purchase items.
                            </p>
                        )}
                    </div>

                    {/* Seller Card */}
                    {product.seller && (
                        <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
                            <StoreLogo
                                logo={product.seller.logo}
                                storeName={product.seller.storeName}
                                size="lg"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold text-slate-900">
                                        {product.seller.storeName}
                                    </p>
                                    <ShieldCheck
                                        className="h-4 w-4 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                </div>
                                {product.seller.description && (
                                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                        {product.seller.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Description & Specifications */}
            <div className="mt-12 grid gap-8 lg:grid-cols-12">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Product Description
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {product.description}
                    </p>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Specifications
                    </h2>
                    {specifications.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-500">
                            No additional specifications provided.
                        </p>
                    ) : (
                        <dl className="mt-4 divide-y divide-slate-100 text-sm">
                            {specifications.map(([key, value]) => (
                                <div
                                    key={key}
                                    className="flex justify-between gap-4 py-2.5"
                                >
                                    <dt className="font-medium text-slate-500">
                                        {key}
                                    </dt>
                                    <dd className="text-right font-medium text-slate-900">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </section>
            </div>
        </div>
    );
}
