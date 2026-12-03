import { Component } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "../ui/Button.jsx";

export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, message: "" };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            message: error?.message || "An unexpected error occurred.",
        };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h1 className="mt-4 text-xl font-bold text-slate-900">
                        Something went wrong
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        {this.state.message}
                    </p>
                    <Button
                        className="mt-5"
                        onClick={() => {
                            this.setState({ hasError: false, message: "" });
                            window.location.reload();
                        }}
                    >
                        Reload page
                    </Button>
                </div>
            );
        }

        return this.props.children;
    }
}
