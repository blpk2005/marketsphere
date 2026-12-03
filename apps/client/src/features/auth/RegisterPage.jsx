import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { getApiErrorMessage, getApiFieldErrors } from "../../lib/api.js";
import { Logo } from "../../components/common/Logo.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";

const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(80, "Name cannot exceed 80 characters"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(72, "Password cannot exceed 72 characters"),
});

export function RegisterPage() {
    useDocumentTitle("Create Account");
    const { register: registerUser } = useAuth();
    const navigate = useNavigate();
    const [formError, setFormError] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(registerSchema),
        mode: "onBlur",
        defaultValues: { name: "", email: "", password: "" },
    });

    const onSubmit = async (values) => {
        setFormError("");
        try {
            const result = await registerUser(values);
            toast.success(`Account created! Welcome, ${result.user.name}`);
            navigate("/", { replace: true });
        } catch (error) {
            const fieldErrors = getApiFieldErrors(error);
            for (const [field, message] of Object.entries(fieldErrors)) {
                setError(field, { message });
            }
            setFormError(
                getApiErrorMessage(error, "Unable to create account")
            );
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center">
                    <Logo to="/" className="justify-center" />
                    <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
                        Create your MarketSphere account
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Shop across verified stores or apply to sell later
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
                                label="Full name"
                                type="text"
                                required
                                autoComplete="name"
                                placeholder="Aarav Sharma"
                                error={errors.name?.message}
                                {...register("name")}
                            />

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
                                autoComplete="new-password"
                                hint="Must be between 8 and 72 characters."
                                placeholder="Create a strong password"
                                error={errors.password?.message}
                                {...register("password")}
                            />

                            <Button
                                type="submit"
                                isLoading={isSubmitting}
                                className="w-full"
                                size="lg"
                            >
                                Create account
                            </Button>
                        </form>

                        <p className="mt-6 text-center text-sm text-slate-600">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="font-semibold text-blue-600 hover:text-blue-700"
                            >
                                Sign in
                            </Link>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
