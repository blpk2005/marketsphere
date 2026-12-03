import { useCallback } from "react";
import { analyticsService } from "../services/analytics.service.js";

export const useAnalytics = () => {
    const track = useCallback((payload) => {
        void analyticsService.trackEvent(payload);
    }, []);

    return { track };
};
