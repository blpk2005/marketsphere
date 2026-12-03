import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { queryClient } from "../lib/queryClient.js";
import { AuthProvider } from "../context/AuthContext.jsx";

export function AppProviders({ children }) {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                {children}
                <Toaster
                    position="top-right"
                    richColors
                    closeButton
                    duration={3500}
                />
            </AuthProvider>
        </QueryClientProvider>
    );
}
