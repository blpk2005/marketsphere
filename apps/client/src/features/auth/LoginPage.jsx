import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { getApiErrorMessage, getApiFieldErrors } from "../../lib/api.js";
import { getPostLoginPath } from "../../lib/utils.js";
import { Logo } from "../../components/common/Logo.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";

const loginSchema = z.object({
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(1, "Password is required").max(72),
});

export function LoginPage() {
    useDocumentTitle("Sign In");
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [formError, setFormError] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(loginSchema),
        mode: "onBlur",
        defaultValues: { email: "", password: "" },
    });

    const onSubmit = async (values) => {
        setFormError("");
        try {
            const result = await login(values);
            toast.success(`Welcome back, ${result.user.name}`);

            navigate(
                getPostLoginPath(result.user.role, location.state?.from),
                { replace: true }
            );
        } catch (error) {
            const fieldErrors = getApiFieldErrors(error);
            for (const [field, message] of Object.entries(fieldErrors)) {
                setError(field, { message });
            }
            setFormError(getApiErrorMessage(error, "Unable to sign in"));
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center">
                    <Logo to="/" className="justify-center" />
                    <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
                        Sign in to your account
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Access your orders, wishlist, or seller store
                    </p>
                </div>

                <Card>
                    <CardContent className="p-6 sm:p-8">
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

                            <Input
                                label="Password"
                                type="password"
                                required
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                error={errors.password?.message}
                                {...register("password")}
                            />

                            <div className="flex justify-end">
                                <Link
                                    to="/forgot-password"
                                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            <Button
                                type="submit"
                                isLoading={isSubmitting}
                                className="w-full"
                                size="lg"
                            >
                                Sign in
                            </Button>
                        </form>

                        <p className="mt-6 text-center text-sm text-slate-600">
                            New to MarketSphere?{" "}
                            <Link
                                to="/register"
                                className="font-semibold text-blue-600 hover:text-blue-700"
                            >
                                Create an account
                            </Link>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
