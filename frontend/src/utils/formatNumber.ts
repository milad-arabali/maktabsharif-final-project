
export function formatNumber(
    num: number | null | undefined,
    precision: number = 2,
    fallback: string = "0"
): string {
    if (num === null || num === undefined) {
        return fallback;
    }

    if (typeof num !== "number" || isNaN(num)) {
        throw new Error("ورودی باید یک عدد معتبر باشد.");
    }
    if (typeof precision !== "number" || precision < 0) {
        throw new Error("Precision باید یک عدد غیر منفی باشد.");
    }

    const map: { suffix: string; threshold: number }[] = [
        { suffix: "تریلیون", threshold: 1e12 },
        { suffix: "میلیارد", threshold: 1e9 },
        { suffix: "میلیون", threshold: 1e6 },
        { suffix: "هزار", threshold: 1e3 },
        { suffix: "", threshold: 1 },
    ];

    const found = map.find((x) => Math.abs(num) >= x.threshold);
    if (found) {
        const formattedValue = (num / found.threshold).toFixed(precision);
        return `${parseFloat(formattedValue)}${found.suffix}`;
    }

    return num.toString();
}
