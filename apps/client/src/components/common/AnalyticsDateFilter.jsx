import { useId, useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "../ui/Button.jsx";

const RANGE_OPTIONS = [
    { value: "7d", label: "Last 7 days" },
    { value: "30d", label: "Last 30 days" },
    { value: "90d", label: "Last 90 days" },
    { value: "all", label: "All time" },
];

export function AnalyticsDateFilter({ value, onChange, dateRangeMeta }) {
    const startId = useId();
    const endId = useId();
    const [customStart, setCustomStart] = useState(value?.startDate || "");
    const [customEnd, setCustomEnd] = useState(value?.endDate || "");
    const [dateError, setDateError] = useState("");

    const activeRange =
        value?.startDate || value?.endDate ? "custom" : value?.range || "30d";

    const handlePreset = (range) => {
        setDateError("");
        setCustomStart("");
        setCustomEnd("");
        onChange({ range, startDate: "", endDate: "" });
    };

    const handleCustomApply = (event) => {
        event.preventDefault();
        if (customStart && customEnd && customStart > customEnd) {
            setDateError("Start date cannot be after end date.");
            return;
        }
        setDateError("");
        onChange({
            range: "custom",
            startDate: customStart,
            endDate: customEnd,
        });
    };

    const rangeLabel =
        dateRangeMeta?.startDate || dateRangeMeta?.endDate
            ? `${dateRangeMeta.startDate || "Start"} to ${dateRangeMeta.endDate || "Today"}`
            : "All recorded dates";

    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Showing data for: {rangeLabel}</span>
                </div>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Preset date ranges">
                    {RANGE_OPTIONS.map((option) => (
                        <Button
                            key={option.value}
                            type="button"
                            size="sm"
                            variant={
                                activeRange === option.value
                                    ? "primary"
                                    : "outline"
                            }
                            onClick={() => handlePreset(option.value)}
                        >
                            {option.label}
                        </Button>
                    ))}
                </div>
            </div>

            <form
                onSubmit={handleCustomApply}
                className="flex flex-wrap items-end gap-2"
            >
                <div>
                    <label
                        htmlFor={startId}
                        className="mb-1 block text-xs font-medium text-slate-600"
                    >
                        From
                    </label>
                    <input
                        id={startId}
                        type="date"
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                </div>
                <div>
                    <label
                        htmlFor={endId}
                        className="mb-1 block text-xs font-medium text-slate-600"
                    >
                        To
                    </label>
                    <input
                        id={endId}
                        type="date"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                </div>
                <Button type="submit" size="sm" variant="secondary">
                    Apply Dates
                </Button>
                {dateError && (
                    <p className="w-full text-xs text-red-600" role="alert">
                        {dateError}
                    </p>
                )}
            </form>
        </div>
    );
}
