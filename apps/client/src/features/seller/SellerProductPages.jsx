import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Info } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useCreateSellerProduct,
    useSellerProductById,
    useUpdateSellerProduct,
} from "./useSeller.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { SellerProductForm } from "./SellerProductForm.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function SellerProductCreatePage() {
    useDocumentTitle("Create Product");
    const navigate = useNavigate();
    const createMutation = useCreateSellerProduct();
    const [serverError, setServerError] = useState("");

    const handleSubmit = async (payload) => {
        setServerError("");
        try {
            await createMutation.mutateAsync(payload);
            navigate("/seller/products");
        } catch (error) {
            setServerError(
                getApiErrorMessage(error, "Unable to create product")
            );
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <Link
                    to="/seller/products"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Products
                </Link>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                    Create New Product
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    New listings are submitted with status <code>pending</code>{" "}
                    for admin approval.
                </p>
            </div>

            <SellerProductForm
                onSubmitPayload={handleSubmit}
                isSubmitting={createMutation.isPending}
                serverError={serverError}
                submitLabel="Submit Product for Approval"
            />
        </div>
    );
}

export function SellerProductEditPage() {
    useDocumentTitle("Edit Product");
    const { id } = useParams();
    const navigate = useNavigate();
    const {
        data: product,
        isLoading,
        isError,
        error,
        refetch,
    } = useSellerProductById(id);
    const updateMutation = useUpdateSellerProduct();
    const [serverError, setServerError] = useState("");

    if (isLoading) {
        return (
            <div className="mx-auto max-w-4xl space-y-6">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="mx-auto max-w-3xl space-y-4">
                <ErrorState
                    title="Product not found"
                    message={getApiErrorMessage(
                        error,
                        "Unable to locate this product in your store."
                    )}
                    onRetry={refetch}
                />
                <Link to="/seller/products">
                    <Button variant="outline">Back to Products</Button>
                </Link>
            </div>
        );
    }

    const handleSubmit = async (payload) => {
        setServerError("");
        try {
            await updateMutation.mutateAsync({ id: product._id, payload });
            navigate("/seller/products");
        } catch (errorObj) {
            setServerError(
                getApiErrorMessage(errorObj, "Unable to update product")
            );
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <Link
                    to="/seller/products"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Products
                </Link>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                    Edit: {product.name}
                </h1>
            </div>

            {product.status === "active" && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <Info
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                        aria-hidden="true"
                    />
                    <p>
                        Saving changes to an active listing automatically moves
                        it back to <strong>pending</strong> status for admin
                        re-approval.
                    </p>
                </div>
            )}

            <SellerProductForm
                initialProduct={product}
                onSubmitPayload={handleSubmit}
                isSubmitting={updateMutation.isPending}
                serverError={serverError}
                submitLabel="Save Product Changes"
            />
        </div>
    );
}
