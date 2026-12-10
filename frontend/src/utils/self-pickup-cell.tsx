import {Getter} from "@tanstack/react-table";
import {Badge} from "@/components/ui";
import {ColorType} from "@/constants/app.ts";


export interface StatusOption {
    value: boolean;
    label: string;
    color: ColorType;
}

export const ordersStatusOptions: StatusOption[] = [
    {
        value: true,
        label: "بله",
        color: "info",
    },
    {
        value: false,
        label: "خیر",
        color: "secondary",
    }
]

export function selfPickupStatusCell({getValue}: { getValue: Getter<any> }) {


    const val = getValue();
    const option = ordersStatusOptions.find((item) => item.value === val);

    return (
        <Badge color={option?.color} className="rounded-full" variant="outlined">
            {option?.label}
        </Badge>
    )
}
