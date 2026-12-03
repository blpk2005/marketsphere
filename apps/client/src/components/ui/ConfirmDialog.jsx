import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal.jsx";
import { Button } from "./Button.jsx";

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title = "Confirm action",
    message = "Are you sure you want to proceed?",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    variant = "danger",
    isLoading = false,
}) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            size="sm"
            closeOnBackdrop={!isLoading}
        >
            <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="pt-1 text-sm leading-relaxed text-slate-600">
                    {message}
                </p>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={isLoading}
                    autoFocus
                >
                    {cancelLabel}
                </Button>
                <Button
                    type="button"
                    variant={variant}
                    onClick={onConfirm}
                    isLoading={isLoading}
                >
                    {confirmLabel}
                </Button>
            </div>
        </Modal>
    );
}
