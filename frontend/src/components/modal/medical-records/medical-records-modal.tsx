import {Dialog, DialogPanel, DialogTitle, Transition, TransitionChild,} from "@headlessui/react";
import {XMarkIcon} from "@heroicons/react/24/outline";
import {UserIcon} from "@heroicons/react/20/solid";
import {Fragment, useEffect, useMemo, useRef, useState} from "react";
import {useForm} from "react-hook-form";
import {toast} from "sonner";

import {Button, Input, Textarea} from "@/components/ui";
import {AppointmentTypes, MedicalRecordsTypes, OrdersTypes, PatientsTypes,} from "@/types";
import {
    createMedicalRecords,
    getMedicalRecordsByPatientId,
    updateMedicalRecords,
} from "@/services/medical-records.service.ts";

interface MedicalRecordsModalProps {
    isOpen: boolean;
    onClose?: (value?: boolean) => void;
    patientData?: PatientsTypes | null;
    orderData?: OrdersTypes | AppointmentTypes | null;
}

type MedicalRecordsFormValues = {
    id?: string;
    bloodPressure: string;
    heartRate: string;
    oxygenSaturation: string;
    heightCm: string;
    weightKg: string;
    bmi: string;
    chronicDiseases: string;
    currentMedications: string;
    allergies: string;
    chiefComplaintHistory: string;
};

const defaultFormValues: MedicalRecordsFormValues = {
    id: undefined,
    bloodPressure: "",
    heartRate: "",
    oxygenSaturation: "",
    heightCm: "",
    weightKg: "",
    bmi: "",
    chronicDiseases: "",
    currentMedications: "",
    allergies: "",
    chiefComplaintHistory: "",
};

const toNumberOrUndefined = (value: string): number | undefined => {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
        return undefined;
    }

    const numericValue = Number(normalizedValue);

    return Number.isFinite(numericValue) ? numericValue : undefined;
};

export function MedicalRecordsModal({
                                        isOpen,
                                        onClose,
                                        patientData,
                                        orderData,
                                    }: MedicalRecordsModalProps) {
    const saveRef = useRef<HTMLButtonElement | null>(null);
    const [lastUpdatedByUser, setLastUpdatedByUser] = useState<string | undefined>();

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: {isSubmitting, errors},
    } = useForm<MedicalRecordsFormValues>({
        defaultValues: defaultFormValues,
    });

    // Support both direct patient payloads and appointment/order payloads.
    const patient = useMemo(() => {
        if (patientData) {
            return patientData;
        }

        return orderData?.patient ?? null;
    }, [patientData, orderData]);

    const patientId = patient?.id;

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const fetchMedicalRecord = async () => {
            reset(defaultFormValues);
            setLastUpdatedByUser(undefined);

            if (!patientId) {
                return;
            }

            try {
                const medicalRecord = await getMedicalRecordsByPatientId(patientId);

                if (!medicalRecord) {
                    reset(defaultFormValues);
                    setLastUpdatedByUser(undefined);
                    return;
                }

                reset({
                    id: medicalRecord.id,
                    bloodPressure: medicalRecord.bloodPressure ?? "",
                    heartRate:
                        medicalRecord.heartRate != null
                            ? String(medicalRecord.heartRate)
                            : "",
                    oxygenSaturation:
                        medicalRecord.oxygenSaturation != null
                            ? String(medicalRecord.oxygenSaturation)
                            : "",
                    heightCm:
                        medicalRecord.heightCm != null
                            ? String(medicalRecord.heightCm)
                            : "",
                    weightKg:
                        medicalRecord.weightKg != null
                            ? String(medicalRecord.weightKg)
                            : "",
                    bmi:
                        medicalRecord.bmi != null
                            ? String(medicalRecord.bmi)
                            : "",
                    chronicDiseases: medicalRecord.chronicDiseases ?? "",
                    currentMedications: medicalRecord.currentMedications ?? "",
                    allergies: medicalRecord.allergies ?? "",
                    chiefComplaintHistory:
                        medicalRecord.chiefComplaintHistory ?? "",
                });

                const fullName = [
                    medicalRecord.lastUpdatedByUser?.firstName,
                    medicalRecord.lastUpdatedByUser?.lastName,
                ]
                    .filter(Boolean)
                    .join(" ");

                setLastUpdatedByUser(fullName || undefined);
            } catch (error) {
                console.error("Failed to fetch medical record:", error);
                toast.error("بیمار پرونده پزشکی ندارد.");
                reset(defaultFormValues);
                setLastUpdatedByUser(undefined);
            }
        };

        void fetchMedicalRecord();
    }, [isOpen, patientId, reset]);

    const heightCm = watch("heightCm");
    const weightKg = watch("weightKg");

    useEffect(() => {
        const height = Number(heightCm);
        const weight = Number(weightKg);

        if (
            !Number.isFinite(height) ||
            !Number.isFinite(weight) ||
            height <= 0 ||
            weight <= 0
        ) {
            setValue("bmi", "");
            return;
        }

        const heightInMeters = height / 100;
        const calculatedBmi = weight / (heightInMeters ** 2);

        setValue("bmi", calculatedBmi.toFixed(2));
    }, [heightCm, weightKg, setValue]);

    const handleClose = () => {
        reset(defaultFormValues);
        setLastUpdatedByUser(undefined);
        onClose?.(false);
    };

    const onSubmit = async (data: MedicalRecordsFormValues) => {
        if (!patientId) {
            toast.error("شناسه بیمار یافت نشد.");
            return;
        }

        const payload: Partial<MedicalRecordsTypes> = {
            patientId,
            bloodPressure: data.bloodPressure.trim() || undefined,
            heartRate: toNumberOrUndefined(data.heartRate),
            oxygenSaturation: toNumberOrUndefined(data.oxygenSaturation),
            heightCm: toNumberOrUndefined(data.heightCm),
            weightKg: toNumberOrUndefined(data.weightKg),
            bmi: toNumberOrUndefined(data.bmi),
            chronicDiseases: data.chronicDiseases.trim() || undefined,
            currentMedications: data.currentMedications.trim() || undefined,
            allergies: data.allergies.trim() || undefined,
            chiefComplaintHistory: data.chiefComplaintHistory.trim() || undefined,
        };

        try {
            if (data.id) {
                await updateMedicalRecords(data.id, payload);
                toast.success("اطلاعات پرونده پزشکی با موفقیت به‌روزرسانی شد!");
            } else {
                await createMedicalRecords(payload);
                toast.success("پرونده پزشکی با موفقیت ایجاد شد!");
            }

            handleClose();
        } catch (error: unknown) {
            console.error("Failed to save medical record:", error);

            const errorMessage =
                error instanceof Error
                    ? error.message
                    : "خطا در ثبت اطلاعات. لطفاً دوباره امتحان کنید.";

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
                                پرونده پزشکی بیمار
                            </DialogTitle>

                            <Button
                                onClick={handleClose}
                                variant="flat"
                                isIcon
                                className="size-7 rounded-full ltr:-mr-1.5 rtl:-ml-1.5"
                            >
                                <XMarkIcon className="size-4.5"/>
                            </Button>
                        </div>

                        {patient && (
                            <div className="px-4 pt-4 sm:px-5">
                                <div className="rounded-lg border border-gray-200 p-4 dark:border-dark-500">
                                    <h4 className="mb-3 text-sm font-semibold text-gray-700 dark:text-dark-100">
                                        اطلاعات بیمار
                                    </h4>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-dark-300">
                                                نام
                                            </p>
                                            <p className="font-semibold text-gray-800 dark:text-dark-100">
                                                {patient.name}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-dark-300">
                                                نام خانوادگی
                                            </p>
                                            <p className="font-semibold text-gray-800 dark:text-dark-100">
                                                {patient.familyName}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-dark-300">
                                                شماره تماس
                                            </p>
                                            <p className="font-semibold text-gray-800 dark:text-dark-100">
                                                {patient.phone}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-dark-300">
                                                آدرس
                                            </p>
                                            <p className="font-semibold text-gray-800 dark:text-dark-100">
                                                {patient.address}
                                            </p>
                                        </div>
                                    </div>

                                    {lastUpdatedByUser && (
                                        <p className="mt-3 text-sm text-gray-500 dark:text-dark-300">
                                            آخرین به‌روزرسانی توسط: {lastUpdatedByUser}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="flex max-h-[70vh] flex-col overflow-y-auto px-4 py-4 sm:px-5">
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <div className="space-y-5">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Input
                                            placeholder="120/80"
                                            prefix={<UserIcon className="size-5"/>}
                                            label="فشار خون"
                                            {...register("bloodPressure")}
                                        />

                                        <Input
                                            type="number"
                                            placeholder="75"
                                            prefix={<UserIcon className="size-5"/>}
                                            label="ضربان قلب"
                                            {...register("heartRate")}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Input
                                            type="number"
                                            placeholder="98"
                                            prefix={<UserIcon className="size-5"/>}
                                            label="درصد اشباع اکسیژن خون"
                                            {...register("oxygenSaturation")}
                                        />

                                        <Input
                                            type="number"
                                            placeholder="170"
                                            prefix={<UserIcon className="size-5"/>}
                                            label="قد بیمار به سانتی‌متر"
                                            {...register("heightCm")}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Input
                                            type="number"
                                            placeholder="70"
                                            prefix={<UserIcon className="size-5"/>}
                                            label="وزن بیمار به کیلوگرم"
                                            {...register("weightKg")}
                                        />

                                        <Input
                                            type="number"
                                            prefix={<UserIcon className="size-5"/>}
                                            label="شاخص توده بدنی (BMI)"
                                            readOnly
                                            {...register("bmi")}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Input
                                            prefix={<UserIcon className="size-5"/>}
                                            label="بیماری‌های مزمن بیمار"
                                            {...register("chronicDiseases")}
                                        />

                                        <Input
                                            prefix={<UserIcon className="size-5"/>}
                                            label="داروهای فعلی بیمار"
                                            {...register("currentMedications")}
                                        />
                                    </div>

                                    <Input
                                        prefix={<UserIcon className="size-5"/>}
                                        label="حساسیت‌های دارویی"
                                        {...register("allergies")}
                                    />

                                    <Textarea
                                        label="شرح حال کلی بیمار"
                                        rows={4}
                                        error={errors.chiefComplaintHistory?.message}
                                        {...register("chiefComplaintHistory")}
                                    />
                                </div>

                                <div className="mt-6 space-x-3 text-end rtl:space-x-reverse">
                                    <Button
                                        type="button"
                                        onClick={handleClose}
                                        variant="outlined"
                                        className="min-w-[7rem] rounded-full"
                                    >
                                        انصراف
                                    </Button>

                                    <Button
                                        ref={saveRef}
                                        type="submit"
                                        color="primary"
                                        disabled={isSubmitting}
                                        className="min-w-[7rem] rounded-full"
                                    >
                                        {isSubmitting ? "در حال ذخیره..." : "ذخیره"}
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
