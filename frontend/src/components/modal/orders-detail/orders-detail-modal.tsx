import {Dialog, DialogPanel, DialogTitle, Transition, TransitionChild,} from "@headlessui/react";
import {XMarkIcon} from "@heroicons/react/24/outline";
import {TrashIcon} from "@heroicons/react/24/solid";
import {Fragment, useEffect, useMemo, useRef, useState} from "react";
import {Controller, useForm} from "react-hook-form";
import {toast} from "sonner";

import {Button, Input, Textarea} from "@/components/ui";
import {CompleteOrderRequest, MedicalServicesTypes, OrdersTypes, PaymentMethodsTypes,} from "@/types";
import {Combobox} from "@/components/shared/form/StyledCombobox.tsx";
import {PaymentsDetails} from "@/components/shared/form/payments-detail.tsx";
import {getMedicalServicesList} from "@/services/medical-services.service.ts";
import {completeOrder, getPaymentMethodsList} from "@/services";
import {formatPrice} from "@/utils/formatPrice";

interface OrdersDetailModalProps {
    isOpen: boolean;
    onClose?: (value?: boolean) => void;
    onCompleted?: () => Promise<void> | void;
    orderData?: OrdersTypes | null;
}

interface ServiceOption {
    label: string;
    value: string;
    medicalServiceId: string;
    nameFa: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
}

interface PaymentOption {
    label: string;
    value: string;
    firstName: string;
    lastName: string;
    cardNumber?: string | null;
    shebaNumber?: string | null;
}

type AppointmentFormValues = {
    service: ServiceOption[];
    totalPrice: number;
    description: string;
    paymentMethod: PaymentOption | null;
};

export function OrdersDetailModal({
                                      isOpen,
                                      onClose,
                                      onCompleted,
                                      orderData,
                                  }: OrdersDetailModalProps) {
    const saveRef = useRef<HTMLButtonElement | null>(null);

    const [allServicesData, setAllServicesData] = useState<MedicalServicesTypes[]>(
        []
    );
    const [allPaymentsData, setAllPaymentsData] = useState<PaymentMethodsTypes[]>(
        []
    );
    const [selectedOrderDetails, setSelectedOrderDetails] = useState<
        ServiceOption[]
    >([]);

    const {
        register,
        handleSubmit,
        control,
        formState: {isSubmitting, errors},
        watch,
        setValue,
        reset,
    } = useForm<AppointmentFormValues>({
        defaultValues: {
            service: [],
            paymentMethod: null,
            totalPrice: 0,
            description: "",
        },
    });

    const normalizeNumber = (value: unknown, fallback = 0) => {
        const numberValue = Number(value);
        return Number.isFinite(numberValue) ? numberValue : fallback;
    };

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const fetchPaymentMethods = async () => {
            try {
                const data = await getPaymentMethodsList();
                setAllPaymentsData(data || []);
            } catch (error) {
                console.error("Error fetching payment methods:", error);
                toast.error("خطا در دریافت روش‌های پرداخت.");
            }
        };

        fetchPaymentMethods();
    }, [isOpen]);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const data = await getMedicalServicesList();
                setAllServicesData(data || []);
            } catch (error) {
                console.error("Error fetching services:", error);
                toast.error("خطا در دریافت لیست خدمات.");
            }
        };

        fetchServices();
    }, []);

    const servicesForCombobox: ServiceOption[] = useMemo(() => {
        return allServicesData
            .filter((service) => !!service.id)
            .map((service) => {
                const unitPrice = normalizeNumber(service.basePrice, 0);
                const quantity = 1;

                return {
                    label: service.nameFa,
                    value: service.id,
                    medicalServiceId: service.id,
                    nameFa: service.nameFa,
                    unitPrice,
                    quantity,
                    lineTotal: unitPrice * quantity,
                };
            });
    }, [allServicesData]);

    const serviceComboboxData: ServiceOption[] = useMemo(() => {
        const servicesMap = new Map<string, ServiceOption>();

        servicesForCombobox.forEach((service) => {
            servicesMap.set(service.medicalServiceId, service);
        });

        selectedOrderDetails.forEach((service) => {
            servicesMap.set(service.medicalServiceId, service);
        });

        return Array.from(servicesMap.values());
    }, [servicesForCombobox, selectedOrderDetails]);

    const paymentsForCombobox: PaymentOption[] = useMemo(() => {
        return allPaymentsData
            .filter(
                (payment): payment is PaymentMethodsTypes & { id: string } =>
                    typeof payment.id === "string" && payment.id.length > 0
            )
            .map((payment) => ({
                label: payment.nameFa ?? "",
                value: payment.id,
                firstName: payment.firstName ?? "",
                lastName: payment.lastName ?? "",
                cardNumber: payment.cardNumber,
                shebaNumber: payment.shebaNumber,
            }));
    }, [allPaymentsData]);


    useEffect(() => {
        if (!orderData || !isOpen) {
            reset({
                service: [],
                paymentMethod: null,
                totalPrice: 0,
                description: "",
            });
            setSelectedOrderDetails([]);
            return;
        }

        const initialServices: ServiceOption[] =
            orderData.orderItems
                ?.map((item) => {
                    if (!item.medicalServiceId) {
                        return null;
                    }

                    const matchedService = servicesForCombobox.find(
                        (service) => service.medicalServiceId === item.medicalServiceId
                    );

                    const unitPrice = normalizeNumber(
                        item.unitPrice,
                        matchedService?.unitPrice ?? 0
                    );
                    const quantity = normalizeNumber(item.quantity, 1);
                    const nameFa = item.nameFa || matchedService?.nameFa || "";
                    const lineTotal = normalizeNumber(
                        item.lineTotal,
                        unitPrice * quantity
                    );

                    return {
                        label: nameFa,
                        value: item.medicalServiceId,
                        medicalServiceId: item.medicalServiceId,
                        nameFa,
                        unitPrice,
                        quantity,
                        lineTotal,
                    };
                })
                .filter((item): item is ServiceOption => item !== null) ?? [];

        const initialPaymentMethod: PaymentOption | null = orderData.paymentMethod?.id
            ? {
                label: orderData.paymentMethod.nameFa ?? "",
                value: orderData.paymentMethod.id,
                firstName: orderData.paymentMethod.firstName ?? "",
                lastName: orderData.paymentMethod.lastName ?? "",
                cardNumber: orderData.paymentMethod.cardNumber,
                shebaNumber: orderData.paymentMethod.shebaNumber,
            }
            : null;

        const calculatedTotal = initialServices.reduce(
            (sum, item) => sum + item.lineTotal,
            0
        );

        const totalPrice = normalizeNumber(orderData.totalAmount, calculatedTotal);

        reset({
            service: initialServices,
            paymentMethod: initialPaymentMethod,
            totalPrice,
            description: orderData.description || "",
        });

        setSelectedOrderDetails(initialServices);
    }, [orderData, isOpen, reset, servicesForCombobox]);

    const selectedPaymentMethodValue = watch("paymentMethod");

    const selectedPaymentMethod = useMemo(() => {
        if (!selectedPaymentMethodValue?.value) {
            return undefined;
        }

        return allPaymentsData.find(
            (item) => item.id === selectedPaymentMethodValue.value
        );
    }, [selectedPaymentMethodValue, allPaymentsData]);

    const recalculateTotal = (services: ServiceOption[]) => {
        const normalizedServices = services.map((service) => {
            const unitPrice = normalizeNumber(service.unitPrice, 0);
            const quantity = normalizeNumber(service.quantity, 0);

            return {
                ...service,
                unitPrice,
                quantity,
                lineTotal: unitPrice * quantity,
            };
        });

        const total = normalizedServices.reduce(
            (sum, service) => sum + service.lineTotal,
            0
        );

        setSelectedOrderDetails(normalizedServices);
        setValue("service", normalizedServices, {shouldValidate: true});
        setValue("totalPrice", total);
    };

    const handleServiceSelection = (selectedOptions: ServiceOption[]) => {
        const normalized = selectedOptions
            .filter((service) => !!service.medicalServiceId)
            .map((service) => {
                const existing = selectedOrderDetails.find(
                    (item) => item.medicalServiceId === service.medicalServiceId
                );

                if (existing) {
                    return existing;
                }

                const unitPrice = normalizeNumber(service.unitPrice, 0);
                const quantity = normalizeNumber(service.quantity, 1);

                return {
                    ...service,
                    value: service.medicalServiceId,
                    label: service.label || service.nameFa,
                    nameFa: service.nameFa || service.label,
                    unitPrice,
                    quantity,
                    lineTotal: unitPrice * quantity,
                };
            });

        recalculateTotal(normalized);
    };

    const handleRemoveService = (medicalServiceId: string) => {
        const updatedDetails = selectedOrderDetails.filter(
            (detail) => detail.medicalServiceId !== medicalServiceId
        );

        recalculateTotal(updatedDetails);
    };

    const handleServiceFieldChange = (
        medicalServiceId: string,
        field: "unitPrice" | "quantity",
        value: number
    ) => {
        const normalizedValue = normalizeNumber(value, 0);

        const updatedDetails = selectedOrderDetails.map((item) => {
            if (item.medicalServiceId !== medicalServiceId) {
                return item;
            }

            const updatedItem = {
                ...item,
                [field]: normalizedValue,
            };

            return {
                ...updatedItem,
                lineTotal: updatedItem.unitPrice * updatedItem.quantity,
            };
        });

        recalculateTotal(updatedDetails);
    };

    const renderOrderServiceDetails = (details: ServiceOption[]) => {
        if (!details.length) {
            return (
                <p className="text-gray-500 dark:text-dark-300">
                    هیچ خدماتی انتخاب نشده است.
                </p>
            );
        }

        return (
            <div className="mt-4 space-y-4">
                {details.map((item) => (
                    <div
                        key={item.medicalServiceId}
                        className="rounded-lg border border-gray-200 p-3 dark:border-dark-500"
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <p className="font-medium text-gray-800 dark:text-dark-100">
                                {item.label}
                            </p>

                            <Button
                                variant="flat"
                                isIcon
                                onClick={() => handleRemoveService(item.medicalServiceId)}
                                className="size-7 rounded-full text-red-500 hover:bg-red-50"
                                aria-label={`حذف ${item.label}`}
                                type="button"
                            >
                                <TrashIcon className="size-4.5"/>
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <Input
                                label="قیمت واحد"
                                type="number"
                                value={item.unitPrice}
                                onChange={(event) =>
                                    handleServiceFieldChange(
                                        item.medicalServiceId,
                                        "unitPrice",
                                        Number(event.target.value)
                                    )
                                }
                            />

                            <Input
                                label="تعداد"
                                type="number"
                                value={item.quantity}
                                onChange={(event) =>
                                    handleServiceFieldChange(
                                        item.medicalServiceId,
                                        "quantity",
                                        Number(event.target.value)
                                    )
                                }
                            />

                            <Input
                                label="جمع ردیف"
                                value={formatPrice(item.lineTotal)}
                                readOnly
                                className="[&_input]:bg-gray-100 dark:[&_input]:bg-dark-600"
                            />
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const handleClose = () => {
        onClose?.(false);
    };

    const onSubmit = async (data: AppointmentFormValues) => {
        if (!orderData?.id) {
            toast.error("شناسه سفارش نامعتبر است.");
            return;
        }

        if (!data.paymentMethod?.value) {
            toast.error("انتخاب روش پرداخت الزامی است.");
            return;
        }

        if (!selectedOrderDetails.length) {
            toast.error("حداقل یک خدمت باید انتخاب شود.");
            return;
        }

        const hasInvalidService = selectedOrderDetails.some(
            (service) => !service.medicalServiceId
        );

        if (hasInvalidService) {
            toast.error("شناسه خدمت پزشکی برای یکی از آیتم‌ها وجود ندارد.");
            return;
        }

        const hasInvalidQuantityOrPrice = selectedOrderDetails.some(
            (service) => service.quantity <= 0 || service.unitPrice < 0
        );

        if (hasInvalidQuantityOrPrice) {
            toast.error("تعداد باید بیشتر از صفر و قیمت باید صفر یا بیشتر باشد.");
            return;
        }

        try {
            const payload: CompleteOrderRequest = {
                paymentMethodId: data.paymentMethod.value,
                description: data.description,
                items: selectedOrderDetails.map((service) => ({
                    medicalServiceId: service.medicalServiceId,
                    quantity: service.quantity,
                    unitPrice: service.unitPrice,
                })),
            };

            await completeOrder(orderData.id, payload);

            toast.success("سفارش با موفقیت نهایی شد.", {
                duration: 5000,
            });

            await onCompleted?.();
            handleClose();
        } catch (error: any) {
            console.error("Error during submission:", error);

            let errorMessage =
                "خطا در نهایی‌سازی سفارش. لطفاً دوباره امتحان کنید.";

            if (error?.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error?.message) {
                errorMessage = error.message;
            }

            toast.error(errorMessage);
        }
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog
                as="div"
                className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden px-4 py-6 sm:px-5"
                onClose={handleClose}
                initialFocus={saveRef}
            >
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div
                        className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity dark:bg-black/30"/>
                </TransitionChild>

                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0 scale-95"
                    enterTo="opacity-100 scale-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100 scale-100"
                    leaveTo="opacity-0 scale-95"
                >
                    <DialogPanel
                        className="dark:bg-dark-700 relative flex w-full max-w-lg origin-top flex-col overflow-hidden rounded-lg bg-white transition-all duration-300">
                        <div
                            className="dark:bg-dark-800 flex items-center justify-between rounded-t-lg bg-gray-200 px-4 py-3 sm:px-5">
                            <DialogTitle
                                as="h3"
                                className="dark:text-dark-100 text-base font-medium text-gray-800"
                            >
                                <p>ثبت جزئیات سفارش</p>
                            </DialogTitle>

                            <Button
                                onClick={handleClose}
                                variant="flat"
                                isIcon
                                className="size-7 rounded-full ltr:-mr-1.5 rtl:-ml-1.5"
                                type="button"
                            >
                                <XMarkIcon className="size-4.5"/>
                            </Button>
                        </div>

                        <div className="flex max-h-[70vh] flex-col overflow-y-auto px-4 py-4 sm:px-5">
                            {orderData?.patient && (
                                <div className="mb-4 rounded-lg border border-gray-200 p-4 dark:border-dark-500">
                                    <h4 className="mb-3 text-sm font-semibold text-gray-700 dark:text-dark-100">
                                        اطلاعات بیمار
                                    </h4>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500 dark:text-dark-300">
                                                نام
                                            </p>
                                            <p className="text-base font-semibold text-gray-800 dark:text-dark-100">
                                                {orderData.patient.name}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium text-gray-500 dark:text-dark-300">
                                                نام خانوادگی
                                            </p>
                                            <p className="text-base font-semibold text-gray-800 dark:text-dark-100">
                                                {orderData.patient.familyName}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium text-gray-500 dark:text-dark-300">
                                                شماره تماس
                                            </p>
                                            <p className="text-base font-semibold text-gray-800 dark:text-dark-100">
                                                {orderData.patient.phone}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium text-gray-500 dark:text-dark-300">
                                                آدرس
                                            </p>
                                            <p className="text-base font-semibold text-gray-800 dark:text-dark-100">
                                                {orderData.patient.address}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit(onSubmit)}>
                                <div className="space-y-5">
                                    <Controller
                                        name="service"
                                        control={control}
                                        rules={{
                                            validate: (value) =>
                                                value.length > 0 || "انتخاب خدمات الزامی است.",
                                        }}
                                        render={({field}) => (
                                            <Combobox
                                                data={serviceComboboxData}
                                                value={field.value || []}
                                                onChange={(value) => {
                                                    const services = value as ServiceOption[];
                                                    field.onChange(services);
                                                    handleServiceSelection(services);
                                                }}
                                                label="خدمات"
                                                placeholder="خدمت را انتخاب یا اضافه کنید"
                                                displayField="label"
                                                multiple={true}
                                                searchFields={["label"]}
                                                highlight={true}
                                                error={errors.service?.message}
                                            />
                                        )}
                                    />

                                    <div>
                                        <h4 className="mb-3 text-lg font-semibold text-gray-700 dark:text-dark-100">
                                            جزئیات سرویس‌های انتخاب شده
                                        </h4>

                                        {renderOrderServiceDetails(selectedOrderDetails)}
                                    </div>

                                    <Input
                                        label="مبلغ کل"
                                        value={formatPrice(watch("totalPrice") ?? 0)}
                                        readOnly
                                        className="[&_input]:bg-gray-100 dark:[&_input]:bg-dark-600"
                                    />

                                    <Textarea
                                        placeholder="توضیحات سفارش"
                                        label="توضیحات"
                                        rows={4}
                                        {...register("description")}
                                        error={errors.description?.message}
                                    />

                                    <Controller
                                        name="paymentMethod"
                                        control={control}
                                        rules={{required: "انتخاب روش پرداخت الزامی است."}}
                                        render={({field}) => (
                                            <Combobox
                                                data={paymentsForCombobox}
                                                value={field.value}
                                                onChange={(selectedItem) => {
                                                    field.onChange(selectedItem);
                                                }}
                                                label="روش پرداخت"
                                                placeholder="روش پرداخت را انتخاب کنید"
                                                displayField="label"
                                                multiple={false}
                                                searchFields={["label"]}
                                                highlight={true}
                                                error={errors.paymentMethod?.message}
                                            />
                                        )}
                                    />

                                    {selectedPaymentMethod && (
                                        <PaymentsDetails paymentMethod={selectedPaymentMethod}/>
                                    )}
                                </div>

                                <div className="mt-6 space-x-3 text-end rtl:space-x-reverse">
                                    <Button
                                        onClick={handleClose}
                                        variant="outlined"
                                        className="min-w-[7rem] rounded-full"
                                        type="button"
                                    >
                                        انصراف
                                    </Button>

                                    <Button
                                        color="primary"
                                        ref={saveRef}
                                        className="min-w-[7rem] rounded-full"
                                        type="submit"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "در حال ذخیره..." : "نهایی‌سازی سفارش"}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </DialogPanel>
                </TransitionChild>
            </Dialog>
        </Transition>
    );
}
