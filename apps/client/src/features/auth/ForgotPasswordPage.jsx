import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { authService } from "../../services/auth.service.js";
import { getApiErrorMessage, getApiFieldErrors } from "../../lib/api.js";
import { Logo } from "../../components/common/Logo.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";

const forgotPasswordSchema = z.object({
    email: z.string().trim().email("Enter a valid email address"),
});

export function ForgotPasswordPage() {
    useDocumentTitle("Forgot Password");
    const [formError, setFormError] = useState("");
    const [submittedEmail, setSubmittedEmail] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(forgotPasswordSchema),
        mode: "onBlur",
        defaultValues: { email: "" },
    });

    const onSubmit = async (values) => {
        setFormError("");
        try {
            const res = await authService.forgotPassword(values.email);
            setSubmittedEmail(values.email);
            toast.success(
                res.message || "Password reset link sent to your email"
            );
        } catch (error) {
            const fieldErrors = getApiFieldErrors(error);
            for (const [field, message] of Object.entries(fieldErrors)) {
                setError(field, { message });
            }
            setFormError(
                getApiErrorMessage(
                    error,
                    "Unable to process password reset request"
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
                        Reset your password
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Enter your registered customer or seller email to
                        receive a reset link
                    </p>
                </div>

                <Card>
                    <CardContent className="p-6 sm:p-8">
                        {submittedEmail ? (
                            <div
                                role="status"
                                aria-live="polite"
                                className="space-y-4 text-center"
                            >
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                    <CheckCircle2
                                        className="h-6 w-6"
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-lg font-semibold text-slate-900">
                                        Check your inbox
                                    </h2>
                                    <p className="text-sm text-slate-600">
                                        We sent a password reset link to{" "}
                                        <strong className="text-slate-900">
                                            {submittedEmail}
                                        </strong>
                                        . The link expires in 15 minutes.
                                    </p>
                                </div>
                                <div className="pt-2">
                                    <Link to="/login">
                                        <Button className="w-full" size="lg">
                                            Back to Sign in
                                        </Button>
                                    </Link>
                                </div>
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
                                    label="Email address"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    placeholder="you@example.com"
                                    error={errors.email?.message}
                                    {...register("email")}
                                />

                                <Button
                                    type="submit"
                                    isLoading={isSubmitting}
                                    className="w-full"
                                    size="lg"
                                >
                                    <Mail
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Send reset link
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
