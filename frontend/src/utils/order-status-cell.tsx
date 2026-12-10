import {Getter} from "@tanstack/react-table";
import {Badge} from "@/components/ui";
import {ColorType} from "@/constants/app.ts";
import {OrderStatusEnum} from "@/enum/order-role.enum.ts";


export interface StatusOption {
    value: OrderStatusEnum;
    label: string;
    color: ColorType;
}

export const orderStatusOptions: StatusOption[] = [
    {
        value: OrderStatusEnum.MOVING_TO_PATIENT,
        label: "حرکت به سمت بیمار",
        color: "info",
    },
    {
        value: OrderStatusEnum.ARRIVED_AT_PATIENT,
        label: "ملاقات با بیمار",
        color: "secondary",
    },
    {
        value: OrderStatusEnum.COMPLETED,
        label: "انجام شده",
        color: "success",
    },
    {
        value: OrderStatusEnum.CANCELLED,
        label: "کنسل شده",
        color: "error",
    }
]

export function orderStatusCell({getValue}: { getValue: Getter<any> }) {


    const val = getValue();
    const option = orderStatusOptions.find((item) => item.value === val);

    return (
        <Badge color={option?.color} className="rounded-full" variant="outlined">
            {option?.label}
        </Badge>
    )
}
