import { RouterProvider } from "react-router-dom";
import { ErrorBoundary } from "../components/common/ErrorBoundary.jsx";
import { AppProviders } from "./providers.jsx";
import { router } from "./router.jsx";

export function App() {
    return (
        <ErrorBoundary>
            <AppProviders>
                <RouterProvider router={router} />
            </AppProviders>
        </ErrorBoundary>
    );
}
