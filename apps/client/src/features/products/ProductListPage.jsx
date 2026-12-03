import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    ChevronLeft,
    ChevronRight,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAnalytics } from "../../hooks/useAnalytics.js";
import { useCategories, useProducts } from "./useProducts.js";
import { ProductCard } from "./ProductCard.jsx";
import { ProductCardSkeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Select } from "../../components/ui/Select.jsx";

const SORT_OPTIONS = [
    { value: "newest", label: "Newest arrivals" },
    { value: "oldest", label: "Oldest first" },
    { value: "price_low", label: "Price: Low to High" },
    { value: "price_high", label: "Price: High to Low" },
    { value: "name", label: "Name: A to Z" },
];

export function ProductListPage() {
    useDocumentTitle("Shop Products");
    const { track } = useAnalytics();
    const [searchParams, setSearchParams] = useSearchParams();
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const minPrice = searchParams.get("minPrice") || "";
    const maxPrice = searchParams.get("maxPrice") || "";
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    // Local draft inputs synced with URL search params
    const [draftSearch, setDraftSearch] = useState(search);
    const [draftMinPrice, setDraftMinPrice] = useState(minPrice);
    const [draftMaxPrice, setDraftMaxPrice] = useState(maxPrice);
    const [priceError, setPriceError] = useState("");

    useEffect(() => {
        setDraftSearch(search);
        setDraftMinPrice(minPrice);
        setDraftMaxPrice(maxPrice);
        setPriceError("");
    }, [search, minPrice, maxPrice]);

    const { data: categories = [] } = useCategories();

    const queryParams = {
        search: search || undefined,
        category: category || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort,
        page,
        limit: 12,
    };

    const { data, isLoading, isError, error, refetch, isFetching } =
        useProducts(queryParams);

    const products = data?.products || [];
    const pagination = data?.pagination || {
        total: 0,
        page: 1,
        totalPages: 1,
        hasNextPage: false,
    };

    const updateParams = (updates, { resetPage = true } = {}) => {
        const next = new URLSearchParams(searchParams);
        for (const [key, val] of Object.entries(updates)) {
            if (val === undefined || val === null || val === "") {
                next.delete(key);
            } else {
                next.set(key, String(val));
            }
        }
        if (resetPage) {
            next.set("page", "1");
        }
        setSearchParams(next);
    };

    const handleApplyFilters = (event) => {
        event.preventDefault();
        setPriceError("");

        const minNum = draftMinPrice !== "" ? Number(draftMinPrice) : null;
        const maxNum = draftMaxPrice !== "" ? Number(draftMaxPrice) : null;

        if (minNum !== null && (!Number.isFinite(minNum) || minNum < 0)) {
            setPriceError("Minimum price must be 0 or greater");
            return;
        }
        if (maxNum !== null && (!Number.isFinite(maxNum) || maxNum < 0)) {
            setPriceError("Maximum price must be 0 or greater");
            return;
        }
        if (minNum !== null && maxNum !== null && minNum > maxNum) {
            setPriceError("Minimum price cannot exceed maximum price");
            return;
        }

        const trimmedSearch = draftSearch.trim();
        if (trimmedSearch) {
            track({ eventType: "search", searchQuery: trimmedSearch });
        }
        if (draftMinPrice !== "" || draftMaxPrice !== "" || category) {
            track({
                eventType: "filter_applied",
                categoryId: category || undefined,
                metadata: {
                    minPrice: draftMinPrice || undefined,
                    maxPrice: draftMaxPrice || undefined,
                    sort,
                },
            });
        }

        updateParams({
            search: trimmedSearch,
            minPrice: draftMinPrice,
            maxPrice: draftMaxPrice,
        });
        setMobileFiltersOpen(false);
    };

    const handleCategoryChange = (nextCat) => {
        if (nextCat) {
            track({
                eventType: "category_view",
                categoryId: nextCat,
            });
            track({
                eventType: "filter_applied",
                categoryId: nextCat,
            });
        }
        updateParams({ category: nextCat });
        setMobileFiltersOpen(false);
    };

    const handleSortChange = (nextSort) => {
        track({
            eventType: "filter_applied",
            categoryId: category || undefined,
            metadata: { sort: nextSort },
        });
        updateParams({ sort: nextSort });
    };

    const handleClearAll = () => {
        setDraftSearch("");
        setDraftMinPrice("");
        setDraftMaxPrice("");
        setPriceError("");
        setSearchParams({});
        setMobileFiltersOpen(false);
    };

    const hasActiveFilters = Boolean(
        search || category || minPrice || maxPrice || sort !== "newest"
    );

    const filterForm = (
        <form onSubmit={handleApplyFilters} className="space-y-6">
            <Input
                label="Keyword search"
                type="search"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder="Search products or brands..."
            />

            <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-slate-800">
                    Category
                </legend>
                <div className="space-y-1.5 pt-1">
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-100">
                        <input
                            type="radio"
                            name="category-filter"
                            checked={category === ""}
                            onChange={() => handleCategoryChange("")}
                            className="accent-blue-600"
                        />
                        <span>All Categories</span>
                    </label>
                    {categories.map((cat) => (
                        <label
                            key={cat._id}
                            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-100"
                        >
                            <input
                                type="radio"
                                name="category-filter"
                                checked={category === cat._id}
                                onChange={() => handleCategoryChange(cat._id)}
                                className="accent-blue-600"
                            />
                            <span className="truncate">{cat.name}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <fieldset className="space-y-3">
                <legend className="text-sm font-medium text-slate-800">
                    Price Range (₹)
                </legend>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <Input
                        label="Min"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        value={draftMinPrice}
                        onChange={(e) => setDraftMinPrice(e.target.value)}
                    />
                    <Input
                        label="Max"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Any"
                        value={draftMaxPrice}
                        onChange={(e) => setDraftMaxPrice(e.target.value)}
                    />
                </div>
                {priceError && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                        {priceError}
                    </p>
                )}
            </fieldset>

            <div className="flex flex-col gap-2 pt-1">
                <Button type="submit" className="w-full">
                    Apply Filters
                </Button>
                {hasActiveFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={handleClearAll}
                        className="w-full"
                    >
                        Reset All
                    </Button>
                )}
            </div>
        </form>
    );

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Page Header */}
            <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {search
                            ? `Search results for "${search}"`
                            : "Marketplace Catalogue"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {isLoading
                            ? "Loading products..."
                            : `${pagination.total} ${
                                  pagination.total === 1 ? "product" : "products"
                              } available`}
                        {isFetching && !isLoading ? " · Updating..." : ""}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setMobileFiltersOpen(true)}
                        className="lg:hidden"
                    >
                        <SlidersHorizontal
                            className="h-4 w-4"
                            aria-hidden="true"
                        />
                        Filters
                    </Button>

                    <div className="w-48">
                        <Select
                            aria-label="Sort products"
                            value={sort}
                            onChange={(e) => handleSortChange(e.target.value)}
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </Select>
                    </div>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Desktop Filter Sidebar */}
                <aside
                    aria-label="Product filters"
                    className="hidden lg:col-span-3 lg:block"
                >
                    <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                                Filters
                            </h2>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleClearAll}
                                    className="text-xs font-medium text-blue-600 hover:underline"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>
                        {filterForm}
                    </div>
                </aside>

                {/* Mobile Filter Drawer */}
                {mobileFiltersOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div
                            className="fixed inset-0 bg-slate-900/50"
                            onClick={() => setMobileFiltersOpen(false)}
                            aria-hidden="true"
                        />
                        <div className="relative z-10 flex w-80 max-w-[85vw] flex-col bg-white p-5 shadow-xl overflow-y-auto">
                            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                                <h2 className="text-base font-semibold text-slate-900">
                                    Filters
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setMobileFiltersOpen(false)}
                                    aria-label="Close filters"
                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                                >
                                    <X className="h-5 w-5" aria-hidden="true" />
                                </button>
                            </div>
                            {filterForm}
                        </div>
                    </div>
                )}

                {/* Product Grid */}
                <div className="lg:col-span-9">
                    {isLoading ? (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, idx) => (
                                <ProductCardSkeleton key={idx} />
                            ))}
                        </div>
                    ) : isError ? (
                        <ErrorState
                            title="Failed to load products"
                            message={
                                error?.response?.data?.message ||
                                "Could not fetch products from the server."
                            }
                            onRetry={refetch}
                        />
                    ) : products.length === 0 ? (
                        <EmptyState
                            title="No matching products found"
                            description="Try adjusting your search keywords, price range, or category filters."
                            action={
                                hasActiveFilters ? (
                                    <Button
                                        variant="outline"
                                        onClick={handleClearAll}
                                    >
                                        Clear all filters
                                    </Button>
                                ) : null
                            }
                        />
                    ) : (
                        <>
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {products.map((product) => (
                                    <ProductCard
                                        key={product._id}
                                        product={product}
                                    />
                                ))}
                            </div>

                            {/* Pagination */}
                            {pagination.totalPages > 1 && (
                                <nav
                                    aria-label="Pagination"
                                    className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5"
                                >
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page <= 1}
                                        onClick={() =>
                                            updateParams(
                                                { page: page - 1 },
                                                { resetPage: false }
                                            )
                                        }
                                    >
                                        <ChevronLeft
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        Previous
                                    </Button>
                                    <span className="text-sm text-slate-600">
                                        Page <strong>{pagination.page}</strong> of{" "}
                                        <strong>{pagination.totalPages}</strong>
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!pagination.hasNextPage}
                                        onClick={() =>
                                            updateParams(
                                                { page: page + 1 },
                                                { resetPage: false }
                                            )
                                        }
                                    >
                                        Next
                                        <ChevronRight
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </Button>
                                </nav>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
