import {formatPrice} from "./formatPrice";

export function formatDollarToToman(value: number, showCurrency: boolean = true): string {
    const formatted = formatPrice(value);
    return showCurrency ? `${formatted} تومان` : formatted;
}
