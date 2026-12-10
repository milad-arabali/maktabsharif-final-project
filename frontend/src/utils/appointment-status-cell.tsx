import {Getter} from "@tanstack/react-table";
import {Badge} from "@/components/ui";
import {ColorType} from "@/constants/app.ts";
import {AppointmentStatusEnum} from "@/enum";


export interface StatusOption {
    value: AppointmentStatusEnum;
    label: string;
    color: ColorType;
}

export const appointmentStatusOptions: StatusOption[] = [
    {
        value: AppointmentStatusEnum.CONFIRMED,
        label: "تایید اولیه",
        color: "info",
    },
    {
        value: AppointmentStatusEnum.PENDING,
        label: "در انتظار",
        color: "secondary",
    },
    {
        value: AppointmentStatusEnum.COMPLETED,
        label: "انجام شده",
        color: "success",
    },
    {
        value: AppointmentStatusEnum.CANCELLED,
        label: "کنسل شده",
        color: "error",
    },
    {
        value: AppointmentStatusEnum.IN_PROGRESS,
        label: "در حال انجام",
        color: "warning",
    },
]

export function appointmentStatusCell({getValue}: { getValue: Getter<any> }) {


    const val = getValue();
    const option = appointmentStatusOptions.find((item) => item.value === val);

    return (
        <Badge color={option?.color} className="rounded-full" variant="outlined">
            {option?.label}
        </Badge>
    )
}
