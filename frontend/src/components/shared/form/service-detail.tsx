import {MedicalServicesTypes} from "@/types";
import {formatPrice} from "@/utils/formatPrice";

interface ServiceDetailsProps {
    services: MedicalServicesTypes[];
    totalPrice: number;
}

export const ServiceDetails: React.FC<ServiceDetailsProps> = ({services, totalPrice}) => {

    if (!services || services.length === 0) {
        return null;
    }
    return (
        <div className=" w-full">
            <div
                role="alert"
                className="overflow-hidden rounded-lg bg-white shadow-lg"
            >
                <div className="flex">
                    <div className="w-1.5 shrink-0 bg-green-500"></div>
                    <div className="px-4 py-3 w-full">
                        <h2 className="text-lg font-bold uppercase text-green-700">جزئیات خدمات</h2>
                        <p className="mt-2 text-base text-gray-700">
                            هزینه کل خدمات انتخاب شده: <span
                            className="font-semibold">{formatPrice(totalPrice)}</span>
                        </p>
                        <div className="mt-4 space-y-3">
                            {services.map((service) => (
                                <div key={service.id}
                                     className="border-b border-gray-200 pb-3 last:border-b-0 last:pb-0">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                        <span className="text-md font-medium text-gray-800">{service.name_fa}</span>
                                        <div
                                            className="flex flex-col items-end text-sm text-gray-600 sm:flex-row sm:items-center sm:space-x-4">
                                            <span>قیمت پایه: {formatPrice(service.basePrice)}</span>
                                            <span
                                                className="mt-1 sm:mt-0">قیمت تعداد: {formatPrice(service.quantityPrice)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
