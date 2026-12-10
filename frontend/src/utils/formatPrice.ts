export function formatPrice(
    value: number | string | null | undefined,
    fallback: string = "۰",
): string {
    if (value === null || value === undefined || value === "") {
        return fallback;
    }

    const amount = typeof value === "number" ? value : Number(value);
    if (Number.isNaN(amount)) {
        return fallback;
    }

    return new Intl.NumberFormat("fa-IR").format(amount);
}
