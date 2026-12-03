import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Edit3, FolderTree, Info, Plus, Power } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useAdminCategories,
    useCreateCategory,
    useUpdateCategory,
} from "./useAdmin.js";
import { getApiErrorMessage, getApiFieldErrors } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Select } from "../../components/ui/Select.jsx";
import { Textarea } from "../../components/ui/Textarea.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Modal } from "../../components/ui/Modal.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../components/ui/Table.jsx";
import { TableSkeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

const categorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Category name must be at least 2 characters")
        .max(80, "Category name cannot exceed 80 characters"),
    description: z.string().trim().max(500).optional().default(""),
    image: z
        .string()
        .trim()
        .url("Enter a valid image URL")
        .optional()
        .or(z.literal("")),
    parentCategory: z.string().optional().or(z.literal("")),
    isActive: z.boolean().default(true),
});

export function AdminCategoriesPage() {
    useDocumentTitle("Category Management");
    const { data: categories = [], isLoading, isError, error, refetch } =
        useAdminCategories();
    const createMutation = useCreateCategory();
    const updateMutation = useUpdateCategory();

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [toggleTarget, setToggleTarget] = useState(null);
    const [formError, setFormError] = useState("");

    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(categorySchema),
        mode: "onBlur",
        defaultValues: {
            name: "",
            description: "",
            image: "",
            parentCategory: "",
            isActive: true,
        },
    });

    const categoryMap = new Map(categories.map((c) => [c._id, c.name]));

    const openCreate = () => {
        setEditingCategory(null);
        setFormError("");
        reset({
            name: "",
            description: "",
            image: "",
            parentCategory: "",
            isActive: true,
        });
        setModalOpen(true);
    };

    const openEdit = (cat) => {
        setEditingCategory(cat);
        setFormError("");
        reset({
            name: cat.name || "",
            description: cat.description || "",
            image: cat.image || "",
            parentCategory: cat.parentCategory || "",
            isActive: cat.isActive !== false,
        });
        setModalOpen(true);
    };

    const onSubmit = async (values) => {
        setFormError("");
        const payload = {
            name: values.name,
            description: values.description || "",
            image: values.image || "",
            parentCategory: values.parentCategory || null,
            isActive: Boolean(values.isActive),
        };

        try {
            if (editingCategory) {
                await updateMutation.mutateAsync({
                    id: editingCategory._id,
                    payload,
                });
            } else {
                await createMutation.mutateAsync(payload);
            }
            setModalOpen(false);
        } catch (err) {
            const fieldErrors = getApiFieldErrors(err);
            for (const [field, msg] of Object.entries(fieldErrors)) {
                setError(field, { message: msg });
            }
            setFormError(getApiErrorMessage(err, "Unable to save category"));
        }
    };

    const handleConfirmToggle = async () => {
        if (!toggleTarget) return;
        await updateMutation.mutateAsync({
            id: toggleTarget._id,
            payload: { isActive: !toggleTarget.isActive },
        });
        setToggleTarget(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Category Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Create, edit, and activate or deactivate marketplace
                        categories
                    </p>
                </div>

                <Button onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    New Category
                </Button>
            </div>

            {isLoading ? (
                <TableSkeleton rows={5} columns={5} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load categories"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : categories.length === 0 ? (
                <EmptyState
                    icon={FolderTree}
                    title="No categories found"
                    description="Create the first marketplace category."
                    action={
                        <Button onClick={openCreate}>Create Category</Button>
                    }
                />
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Category</TableHead>
                            <TableHead>Slug</TableHead>
                            <TableHead>Parent</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories.map((cat) => (
                            <TableRow key={cat._id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                            <ProductImage
                                                src={cat.image}
                                                alt={cat.name}
                                                className="h-full w-full"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-900">
                                                {cat.name}
                                            </p>
                                            {cat.description && (
                                                <p className="max-w-sm truncate text-xs text-slate-500">
                                                    {cat.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="font-mono text-xs text-slate-600">
                                    {cat.slug}
                                </TableCell>
                                <TableCell className="text-slate-600">
                                    {cat.parentCategory
                                        ? categoryMap.get(cat.parentCategory) ||
                                          "—"
                                        : "Top-level"}
                                </TableCell>
                                <TableCell>
                                    <StatusBadge
                                        status={
                                            cat.isActive ? "active" : "archived"
                                        }
                                    />
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openEdit(cat)}
                                        >
                                            <Edit3
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            Edit
                                        </Button>
                                        <Button
                                            variant={
                                                cat.isActive
                                                    ? "ghost"
                                                    : "primary"
                                            }
                                            size="sm"
                                            onClick={() => setToggleTarget(cat)}
                                        >
                                            <Power
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            {cat.isActive
                                                ? "Deactivate"
                                                : "Activate"}
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Categories are deactivated via <code>isActive: false</code>{" "}
                    (<code>PATCH /api/categories/:id</code>); hard deletion is
                    not exposed by the backend.
                </p>
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingCategory ? "Edit Category" : "Create Category"}
                size="md"
            >
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="space-y-4"
                >
                    {formError && (
                        <div
                            role="alert"
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                        >
                            {formError}
                        </div>
                    )}

                    <Input
                        label="Category name"
                        required
                        error={errors.name?.message}
                        {...register("name")}
                    />

                    <Textarea
                        label="Description"
                        rows={3}
                        error={errors.description?.message}
                        {...register("description")}
                    />

                    <Input
                        label="Image URL"
                        placeholder="https://..."
                        error={errors.image?.message}
                        {...register("image")}
                    />

                    <Select
                        label="Parent Category"
                        error={errors.parentCategory?.message}
                        {...register("parentCategory")}
                    >
                        <option value="">None (Top-level)</option>
                        {categories
                            .filter(
                                (c) =>
                                    !editingCategory ||
                                    c._id !== editingCategory._id
                            )
                            .map((c) => (
                                <option key={c._id} value={c._id}>
                                    {c.name}
                                </option>
                            ))}
                    </Select>

                    <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            className="accent-blue-600"
                            {...register("isActive")}
                        />
                        Category is active
                    </label>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            isLoading={
                                createMutation.isPending ||
                                updateMutation.isPending
                            }
                        >
                            {editingCategory ? "Save Changes" : "Create"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={Boolean(toggleTarget)}
                onClose={() => setToggleTarget(null)}
                onConfirm={handleConfirmToggle}
                title={
                    toggleTarget?.isActive
                        ? `Deactivate ${toggleTarget.name}?`
                        : `Activate ${toggleTarget?.name}?`
                }
                message={
                    toggleTarget?.isActive
                        ? "Deactivating a category hides its listings from public buyer navigation and catalogue results."
                        : "Activating this category restores its visibility in the storefront."
                }
                confirmLabel={
                    toggleTarget?.isActive ? "Deactivate" : "Activate"
                }
                variant={toggleTarget?.isActive ? "danger" : "primary"}
                isLoading={updateMutation.isPending}
            />
        </div>
    );
}
