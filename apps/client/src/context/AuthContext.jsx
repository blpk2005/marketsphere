import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthContext } from "./auth-context.js";
import { authService } from "../services/auth.service.js";
import { sellerService } from "../services/seller.service.js";
import { queryKeys } from "../lib/queryClient.js";
import { UNAUTHORIZED_EVENT } from "../lib/api.js";

export function AuthProvider({ children }) {
    const qc = useQueryClient();

    const {
        data: user = null,
        isLoading: isUserLoading,
        refetch: refetchUser,
    } = useQuery({
        queryKey: queryKeys.auth.me,
        queryFn: async () => {
            try {
                return await authService.getCurrentUser();
            } catch (error) {
                if (error?.response?.status === 401) {
                    return null;
                }
                throw error;
            }
        },
        staleTime: 5 * 60 * 1000,
    });

    const canHaveSellerProfile =
        user?.role === "buyer" || user?.role === "seller";

    const {
        data: sellerProfile = null,
        isLoading: isSellerLoading,
        refetch: refetchSeller,
    } = useQuery({
        queryKey: queryKeys.seller.me,
        queryFn: async () => {
            try {
                return await sellerService.getMyProfile();
            } catch (error) {
                if (
                    error?.response?.status === 404 ||
                    error?.response?.status === 401
                ) {
                    return null;
                }
                throw error;
            }
        },
        enabled: canHaveSellerProfile,
        staleTime: 2 * 60 * 1000,
    });

    useEffect(() => {
        const handleUnauthorized = () => {
            const current = qc.getQueryData(queryKeys.auth.me);
            if (current) {
                toast.error("Your session has expired. Please sign in again.");
            }
            qc.setQueryData(queryKeys.auth.me, null);
            qc.setQueryData(queryKeys.seller.me, null);
            qc.removeQueries({ queryKey: queryKeys.cart.current });
            qc.removeQueries({ queryKey: queryKeys.wishlist.current });
            qc.removeQueries({ queryKey: ["orders"] });
        };

        window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
        return () => {
            window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
        };
    }, [qc]);

    const login = async (credentials) => {
        const data = await authService.login(credentials);
        qc.removeQueries({ queryKey: queryKeys.cart.current });
        qc.removeQueries({ queryKey: queryKeys.wishlist.current });
        qc.removeQueries({ queryKey: ["orders"] });
        qc.removeQueries({ queryKey: ["seller"] });
        qc.removeQueries({ queryKey: ["admin"] });
        if (data?.user) {
            qc.setQueryData(queryKeys.auth.me, data.user);
        }
        await qc.invalidateQueries({ queryKey: queryKeys.auth.me });
        if (
            data?.user?.role === "buyer" ||
            data?.user?.role === "seller"
        ) {
            await qc.invalidateQueries({ queryKey: queryKeys.seller.me });
        }
        return data;
    };

    const register = async (payload) => {
        const data = await authService.register(payload);
        await qc.invalidateQueries({ queryKey: queryKeys.auth.me });
        return data;
    };

    const logout = async () => {
        try {
            await authService.logout();
        } finally {
            qc.setQueryData(queryKeys.auth.me, null);
            qc.setQueryData(queryKeys.seller.me, null);
            qc.removeQueries({ queryKey: queryKeys.cart.current });
            qc.removeQueries({ queryKey: queryKeys.wishlist.current });
            qc.removeQueries({ queryKey: ["orders"] });
            qc.removeQueries({ queryKey: ["seller"] });
            qc.removeQueries({ queryKey: ["admin"] });
        }
    };

    const refreshAuth = async () => {
        await refetchUser();
        if (canHaveSellerProfile) {
            await refetchSeller();
        }
    };

    const value = {
        user,
        sellerProfile,
        role: user?.role || null,
        isAuthenticated: Boolean(user),
        isLoading: isUserLoading || (canHaveSellerProfile && isSellerLoading),
        login,
        register,
        logout,
        refreshAuth,
    };

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}
