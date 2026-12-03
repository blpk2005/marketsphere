import { useId, useRef, useState } from "react";
import { ImagePlus, UploadCloud } from "lucide-react";
import { getApiErrorMessage } from "../../lib/api.js";

const ACCEPTED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export function ImageDropzone({
    label = "Upload images",
    hint = "Drag and drop JPG, PNG, WEBP, AVIF, or GIF files here, or browse (max 5 MB each).",
    multiple = false,
    maxFiles = 1,
    disabled = false,
    onFilesSelected,
}) {
    const inputId = useId();
    const hintId = `${inputId}-hint`;
    const inputRef = useRef(null);
    const dragDepthRef = useRef(0);

    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [statusMessage, setStatusMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const isBlocked = disabled || isUploading || maxFiles <= 0;

    const processFiles = async (fileList) => {
        if (isBlocked || !fileList?.length) return;

        setErrorMessage("");
        const incoming = Array.from(fileList);

        if (maxFiles > 0 && incoming.length > maxFiles) {
            setErrorMessage(
                maxFiles === 1
                    ? "Select 1 image file at a time."
                    : `You can upload at most ${maxFiles} more image${maxFiles === 1 ? "" : "s"}.`
            );
            return;
        }

        const validFiles = [];
        for (const file of incoming) {
            if (!ACCEPTED_MIME_TYPES.has(file.type)) {
                setErrorMessage(
                    `"${file.name}" is not a supported image format. Use JPG, PNG, WEBP, AVIF, or GIF.`
                );
                return;
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                setErrorMessage(
                    `"${file.name}" exceeds the 5 MB limit.`
                );
                return;
            }
            validFiles.push(file);
        }

        setIsUploading(true);
        setProgress(0);
        setStatusMessage(
            `Uploading ${validFiles.length} image${validFiles.length === 1 ? "" : "s"} to Cloudinary...`
        );

        try {
            await onFilesSelected(validFiles, (pct) => setProgress(pct));
            setProgress(100);
            setStatusMessage(
                `Uploaded ${validFiles.length} image${validFiles.length === 1 ? "" : "s"}.`
            );
        } catch (error) {
            setStatusMessage("");
            setErrorMessage(
                getApiErrorMessage(error, "Image upload failed. Please try again.")
            );
        } finally {
            setIsUploading(false);
            if (inputRef.current) {
                inputRef.current.value = "";
            }
        }
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isBlocked) return;
        dragDepthRef.current += 1;
        setIsDragging(true);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isBlocked) {
            e.dataTransfer.dropEffect = "copy";
        }
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
        if (dragDepthRef.current === 0) {
            setIsDragging(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragDepthRef.current = 0;
        setIsDragging(false);
        if (isBlocked) return;
        void processFiles(e.dataTransfer.files);
    };

    const handleChange = (e) => {
        void processFiles(e.target.files);
    };

    return (
        <div className="space-y-2">
            <label
                htmlFor={inputId}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`group flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                    isBlocked
                        ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-65"
                        : isDragging
                          ? "border-blue-600 bg-blue-50/70"
                          : "border-slate-300 bg-slate-50/60 hover:border-blue-500 hover:bg-blue-50/30"
                }`}
            >
                <input
                    ref={inputRef}
                    id={inputId}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    multiple={multiple}
                    disabled={isBlocked}
                    aria-describedby={hintId}
                    onChange={handleChange}
                    className="visually-hidden"
                />

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm ring-1 ring-slate-200">
                    {isDragging ? (
                        <UploadCloud className="h-5 w-5" aria-hidden="true" />
                    ) : (
                        <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    )}
                </div>

                <p className="mt-3 text-sm font-semibold text-slate-900">
                    {isUploading
                        ? "Uploading to Cloudinary..."
                        : isDragging
                          ? "Drop image files here"
                          : label}
                </p>
                <p id={hintId} className="mt-1 max-w-md text-xs text-slate-500">
                    {hint}
                </p>
            </label>

            {isUploading && (
                <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>Uploading...</span>
                        <span>{progress}%</span>
                    </div>
                    <progress
                        aria-label="Image upload progress"
                        max={100}
                        value={progress}
                        className="h-2 w-full overflow-hidden rounded-full accent-blue-600"
                    />
                </div>
            )}

            {statusMessage && !isUploading && !errorMessage && (
                <p role="status" className="text-xs font-medium text-emerald-700">
                    {statusMessage}
                </p>
            )}

            {errorMessage && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                    {errorMessage}
                </div>
            )}
        </div>
    );
}
