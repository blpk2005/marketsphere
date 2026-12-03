import { Link } from "react-router-dom";
import {
    ArrowRight,
    CheckCircle2,
    Layers,
    ShieldCheck,
    Sparkles,
    Store,
    Truck,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useCategories, useProducts } from "../products/useProducts.js";
import { ProductCard } from "../products/ProductCard.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
import { ProductCardSkeleton, Skeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function HomePage() {
    useDocumentTitle("Marketplace Home");

    const {
        data: categories = [],
        isLoading: categoriesLoading,
        isError: categoriesError,
        refetch: refetchCategories,
    } = useCategories();

    const {
        data: latestData,
        isLoading: latestLoading,
        isError: latestError,
        refetch: refetchLatest,
    } = useProducts({ sort: "newest", limit: 8 });

    const {
        data: highlightedData,
        isLoading: highlightedLoading,
        isError: highlightedError,
        refetch: refetchHighlighted,
    } = useProducts({ sort: "price_high", limit: 4 });

    const latestProducts = latestData?.products || [];
    const highlightedProducts = highlightedData?.products || [];

    // Derive unique active seller stores from fetched listings.
    const activeStores = Array.from(
        new Map(
            [...highlightedProducts, ...latestProducts]
                .map((p) => p.seller)
                .filter(Boolean)
                .map((seller) => [seller._id, seller])
        ).values()
    ).slice(0, 6);

    return (
        <div className="space-y-14 pb-10">
            {/* Hero Banner */}
            <section className="border-b border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
                    <div className="space-y-6 lg:col-span-7">
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-200">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Verified Multi-Vendor Marketplace
                        </span>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                            Shop curated products directly from independent stores.
                        </h1>
                        <p className="max-w-xl text-base leading-relaxed text-slate-300">
                            Compare variants across electronics, fashion, and
                            home living with real-time stock visibility, unified
                            multi-seller checkout, and transparent order tracking.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link to="/products">
                                <Button size="lg" variant="amber">
                                    Shop Marketplace
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Button>
                            </Link>
                            <Link to="/become-seller">
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="border-slate-600 bg-transparent text-white hover:bg-white/10"
                                >
                                    <Store className="h-4 w-4" aria-hidden="true" />
                                    Become a Seller
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
                        <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                            <ShieldCheck
                                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-sm font-semibold">
                                    Admin-Verified Sellers
                                </p>
                                <p className="mt-0.5 text-xs text-slate-300">
                                    Every storefront and listing is reviewed before
                                    going live.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                            <CheckCircle2
                                className="mt-0.5 h-5 w-5 shrink-0 text-blue-400"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-sm font-semibold">
                                    Atomic Inventory Protection
                                </p>
                                <p className="mt-0.5 text-xs text-slate-300">
                                    Variant stock is verified and reserved during
                                    idempotent checkout.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                            <Truck
                                className="mt-0.5 h-5 w-5 shrink-0 text-amber-400"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-sm font-semibold">
                                    Per-Item Fulfillment Tracking
                                </p>
                                <p className="mt-0.5 text-xs text-slate-300">
                                    Follow each seller&apos;s item from confirmation
                                    to delivery.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Categories */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-end justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                            Shop by Category
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Explore active marketplace departments
                        </p>
                    </div>
                    <Link
                        to="/products"
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                        View all &rarr;
                    </Link>
                </div>

                {categoriesLoading ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <Skeleton key={idx} className="h-24 rounded-2xl" />
                        ))}
                    </div>
                ) : categoriesError ? (
                    <ErrorState
                        title="Could not load categories"
                        onRetry={refetchCategories}
                    />
                ) : categories.length === 0 ? (
                    <EmptyState
                        icon={Layers}
                        title="No active categories"
                        description="Categories will appear here once configured."
                    />
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                        {categories.map((cat) => (
                            <Link
                                key={cat._id}
                                to={`/products?category=${cat._id}`}
                                className="group relative flex min-h-36 flex-col justify-end overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 p-4 text-white shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
                            >
                                {cat.image ? (
                                    <>
                                        <img
                                            src={cat.image}
                                            alt=""
                                            loading="lazy"
                                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-900/15 transition-opacity group-hover:opacity-95"
                                        />
                                    </>
                                ) : (
                                    <Layers
                                        aria-hidden="true"
                                        className="absolute right-3 top-3 h-10 w-10 text-white/15 transition-transform duration-300 group-hover:scale-110"
                                    />
                                )}
                                <div className="relative z-10">
                                    <p className="font-semibold text-white group-hover:text-blue-200">
                                        {cat.name}
                                    </p>
                                    {cat.description && (
                                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-200/90">
                                            {cat.description}
                                        </p>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* Curated / Trending Spotlight (backed by GET /products?sort=price_high) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-end justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                            Featured Highlights
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Premium listings across verified storefronts
                        </p>
                    </div>
                    <Link
                        to="/products?sort=price_high"
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                        Explore more &rarr;
                    </Link>
                </div>

                {highlightedLoading ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, idx) => (
                            <ProductCardSkeleton key={idx} />
                        ))}
                    </div>
                ) : highlightedError ? (
                    <ErrorState
                        title="Unable to load featured products"
                        onRetry={refetchHighlighted}
                    />
                ) : highlightedProducts.length === 0 ? (
                    <EmptyState
                        title="No products available yet"
                        description="Check back soon as sellers publish new listings."
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {highlightedProducts.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                )}
            </section>

            {/* Promotional Banner */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-blue-200 bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-sm sm:flex-row sm:items-center sm:p-10">
                    <div className="max-w-xl space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                            For Independent Merchants
                        </p>
                        <h2 className="text-2xl font-bold sm:text-3xl">
                            Launch your storefront on MarketSphere
                        </h2>
                        <p className="text-sm leading-relaxed text-blue-100">
                            Start on the Free seller plan, manage multi-variant
                            inventory, and track real-time conversions and orders
                            from one portal.
                        </p>
                    </div>
                    <Link to="/become-seller" className="shrink-0">
                        <Button size="lg" variant="amber">
                            Apply as a Seller
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                    </Link>
                </div>
            </section>

            {/* Recently Added Products */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-end justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                            Recently Added
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Fresh arrivals approved by marketplace moderators
                        </p>
                    </div>
                    <Link
                        to="/products?sort=newest"
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                        Shop newest &rarr;
                    </Link>
                </div>

                {latestLoading ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <ProductCardSkeleton key={idx} />
                        ))}
                    </div>
                ) : latestError ? (
                    <ErrorState
                        title="Unable to load recent arrivals"
                        onRetry={refetchLatest}
                    />
                ) : latestProducts.length === 0 ? (
                    <EmptyState
                        title="No products listed yet"
                        description="Once sellers publish products and admins approve them, they will appear here."
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {latestProducts.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                )}
            </section>

            {/* Active Stores Showcase (derived from loaded listings) */}
            {activeStores.length > 0 && (
                <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                            Verified Storefronts
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Trusted sellers active in the catalogue
                        </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {activeStores.map((store) => (
                            <Link
                                key={store._id}
                                to="/products"
                                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-blue-300"
                            >
                                <StoreLogo
                                    logo={store.logo}
                                    storeName={store.storeName}
                                    size="lg"
                                />
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-slate-900">
                                        {store.storeName}
                                    </p>
                                    <p className="truncate text-xs text-slate-500">
                                        @{store.slug}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
