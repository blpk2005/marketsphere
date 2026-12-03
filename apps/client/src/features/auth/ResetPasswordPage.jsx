import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { authService } from "../../services/auth.service.js";
import { getApiErrorMessage, getApiFieldErrors } from "../../lib/api.js";
import { Logo } from "../../components/common/Logo.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";

const resetPasswordSchema = z
    .object({
        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(72, "Password cannot exceed 72 characters"),
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match",
    });

export function ResetPasswordPage() {
    useDocumentTitle("Set New Password");
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token")?.trim() || "";
    const [formError, setFormError] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(resetPasswordSchema),
        mode: "onBlur",
        defaultValues: { password: "", confirmPassword: "" },
    });

    const onSubmit = async (values) => {
        setFormError("");
        try {
            const res = await authService.resetPassword({
                token,
                password: values.password,
            });
            toast.success(
                res.message || "Password updated. You can now sign in."
            );
            navigate("/login", { replace: true });
        } catch (error) {
            const fieldErrors = getApiFieldErrors(error);
            for (const [field, message] of Object.entries(fieldErrors)) {
                setError(field, { message });
            }
            setFormError(
                getApiErrorMessage(
                    error,
                    "Unable to reset password. Request a fresh link."
                )
            );
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center">
                    <Logo to="/" className="justify-center" />
                    <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
                        Choose a new password
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Enter a new password for your MarketSphere account
                    </p>
                </div>

                <Card>
                    <CardContent className="p-6 sm:p-8">
                        {!token ? (
                            <div role="alert" className="space-y-4 text-center">
                                <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                                    This password reset link is missing a token
                                    or is incomplete.
                                </p>
                                <Link to="/forgot-password">
                                    <Button className="w-full" size="lg">
                                        Request a new reset link
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleSubmit(onSubmit)}
                                noValidate
                                className="space-y-4"
                            >
                                {formError && (
                                    <div
                                        role="alert"
                                        className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                                    >
                                        {formError}
                                    </div>
                                )}

                                <Input
                                    label="New password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    placeholder="Minimum 8 characters"
                                    hint="At least 8 characters"
                                    error={errors.password?.message}
                                    {...register("password")}
                                />

                                <Input
                                    label="Confirm new password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    placeholder="Re-enter your new password"
                                    error={errors.confirmPassword?.message}
                                    {...register("confirmPassword")}
                                />

                                <Button
                                    type="submit"
                                    isLoading={isSubmitting}
                                    className="w-full"
                                    size="lg"
                                >
                                    <KeyRound
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Reset Password
                                </Button>
                            </form>
                        )}

                        <div className="mt-6 text-center">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                            >
                                <ArrowLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Return to Sign in
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
