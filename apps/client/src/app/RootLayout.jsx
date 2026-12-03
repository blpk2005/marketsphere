import { useLayoutEffect } from "react";
import {
    Outlet,
    ScrollRestoration,
    useLocation,
    useNavigationType,
} from "react-router-dom";

export function RootLayout() {
    const { pathname, search, hash } = useLocation();
    const navigationType = useNavigationType();

    useLayoutEffect(() => {
        if (hash) return;
        if (navigationType !== "POP") {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
    }, [pathname, search, hash, navigationType]);

    return (
        <>
            <ScrollRestoration />
            <Outlet />
        </>
    );
}
