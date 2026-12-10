import {Getter} from "@tanstack/react-table";
import {Badge} from "@/components/ui";
import {MedicalServicesTypes} from "@/types";
import {Tooltip as ReactTooltip} from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

export function serviceInfoCell({getValue}: { getValue: Getter<MedicalServicesTypes[] | any> }) {
    const serviceInfos = (getValue() as MedicalServicesTypes[]) || [];

    if (!serviceInfos || serviceInfos.length === 0) {
        return "سرویس نامشخص";
    }

    const serviceNames = serviceInfos.map(service => service.nameFa).join("، ");

    const firstTwoServices = serviceInfos.slice(0, 2);
    const remainingServices = serviceInfos.slice(2);
    const tooltipId = `service-tooltip-${Math.random().toString(36).substr(2, 9)}`;

    return (
        <div className="flex items-center gap-1">

            {firstTwoServices.map((service) => (
                <Badge key={service.id} color="info" className="rounded-full" variant="outlined">
                    {service.nameFa}
                </Badge>
            ))}

            {remainingServices.length > 0 && (
                <span
                    data-tooltip-id={tooltipId}
                    data-tooltip-content={serviceNames}
                    className="cursor-pointer"
                >
                    ...
                </span>
            )}

            {remainingServices.length > 0 && (
                <ReactTooltip
                    id={tooltipId}
                    content={serviceNames}
                    opacity={1}
                    style={{
                        padding: "0.3rem 0.75rem",
                        borderRadius: "0.5rem",
                        zIndex: 1000,
                    }}
                />
            )}
        </div>
    );
}
