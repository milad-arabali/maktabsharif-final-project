import {Dialog, DialogPanel, DialogTitle, Transition, TransitionChild,} from "@headlessui/react";
import {XMarkIcon} from "@heroicons/react/24/outline";
import {Fragment, useRef} from "react";
import {useForm} from "react-hook-form";
import {toast} from "sonner";

import {Button} from "@/components/ui";
import {repeatOrder} from "@/services/orders.service.ts";
import {OrdersTypes} from "@/types";

interface RepeatOrderModalProps {
    isOpen: boolean;
    onClose?: () => void;
    orderData?: OrdersTypes | null;
}

type RepeatOrderFormValues = {
    selfPickup: boolean;
};

export function RepeatOrderModal({
                                     isOpen,
                                     onClose,
                                     orderData,
                                 }: RepeatOrderModalProps) {
    const saveRef = useRef(null);

    const {
        register,
        handleSubmit,
        formState: {isSubmitting},
        reset,
    } = useForm<RepeatOrderFormValues>({
        defaultValues: {
            selfPickup: false,
        },
    });

    const handleClose = () => {
        reset();
        onClose?.();
    };

    const onSubmit = async (data: RepeatOrderFormValues) => {
        if (!orderData?.id) {
            toast.error("شناسه سفارش نامعتبر است.");
            return;
        }

        try {
            await repeatOrder(orderData.id, data.selfPickup);
            toast.success("تکرار سفارش با موفقیت انجام شد.", {
                duration: 5000,
            });
            handleClose();
        } catch (error: any) {
            const errorMessage =
                error?.response?.data?.message ||
                error?.message ||
                "خطا در ثبت تکرار سفارش. لطفاً دوباره امتحان کنید.";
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
                <TransitionChild as={Fragment}>
                    <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"/>
                </TransitionChild>

                <TransitionChild as={Fragment}>
                    <DialogPanel
                        className="dark:bg-dark-700 relative flex w-full max-w-lg flex-col overflow-hidden rounded-lg bg-white">
                        <div className="dark:bg-dark-800 flex items-center justify-between bg-gray-200 px-4 py-3">
                            <DialogTitle className="text-base font-medium">
                                تکرار سفارش
                            </DialogTitle>

                            <Button
                                onClick={handleClose}
                                variant="flat"
                                isIcon
                                className="size-7 rounded-full"
                            >
                                <XMarkIcon className="size-4.5"/>
                            </Button>
                        </div>

                        <div className="flex flex-col px-4 py-4">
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
                                    <div className="flex items-center gap-2">
                                        <label htmlFor="selfPickup" className="font-bold">
                                            خودم می‌رم
                                        </label>
                                        <input
                                            id="selfPickup"
                                            type="checkbox"
                                            {...register("selfPickup")}
                                        />
                                    </div>
                                </div>

                                <div className="mt-6 space-x-3 text-end">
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
                                        {isSubmitting ? "در حال ذخیره..." : "ثبت"}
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
