import { Suspense } from "react";
import { PageLoader } from "../components/feedback/Skeleton.jsx";

export function RouteSuspense({ children }) {
    return (
        <Suspense fallback={<PageLoader label="Loading page..." />}>
            {children}
        </Suspense>
    );
}
