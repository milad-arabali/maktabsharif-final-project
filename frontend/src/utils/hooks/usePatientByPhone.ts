import {useCallback, useEffect} from "react";
import {useDebounce} from "use-debounce";
import {toast} from "sonner";
import {Path, PathValue, UseFormSetValue} from "react-hook-form";
import {getPatientByPhone} from "@/services";

interface UsePatientByPhoneProps<T extends Record<string, any>> {
    phone: string;
    setValue: UseFormSetValue<T>;
    firstNameField?: Path<T>;
    lastNameField?: Path<T>;
    addressField?: Path<T>;
    nationalCodeField?: Path<T>;
    patientIdField?: Path<T>;
}

export function usePatientByPhone<T extends Record<string, any>>({
                                                                     phone,
                                                                     setValue,
                                                                     firstNameField,
                                                                     lastNameField,
                                                                     addressField,
                                                                     nationalCodeField,
                                                                     patientIdField,
                                                                 }: UsePatientByPhoneProps<T>) {
    const [debouncedPhone] = useDebounce(phone, 300);

    const fetchPatient = useCallback(
        async (phoneVal: string) => {
            const normalizedPhone = phoneVal?.trim();

            if (!normalizedPhone || normalizedPhone.length < 11) {
                if (patientIdField) {
                    setValue(patientIdField, undefined as PathValue<T, Path<T>>);
                }
                return;
            }

            try {
                const patient = await getPatientByPhone(normalizedPhone);

                if (!patient?.id) {
                    if (patientIdField) {
                        setValue(patientIdField, undefined as PathValue<T, Path<T>>);
                    }
                    return;
                }

                if (firstNameField) {
                    setValue(
                        firstNameField,
                        patient.name as PathValue<T, typeof firstNameField>
                    );
                }

                if (lastNameField) {
                    setValue(
                        lastNameField,
                        patient.familyName as PathValue<T, typeof lastNameField>
                    );
                }

                if (addressField && patient.address) {
                    setValue(
                        addressField,
                        patient.address as PathValue<T, typeof addressField>
                    );
                }

                if (nationalCodeField && patient.nationalCode) {
                    setValue(
                        nationalCodeField,
                        patient.nationalCode as PathValue<T, typeof nationalCodeField>
                    );
                }

                if (patientIdField) {
                    setValue(
                        patientIdField,
                        patient.id as PathValue<T, typeof patientIdField>
                    );
                }

                toast.info(`بیمار با شماره ${normalizedPhone} پیدا شد و اطلاعات بارگذاری گردید.`);
            } catch (error: any) {
                if (patientIdField) {
                    setValue(patientIdField, undefined as PathValue<T, Path<T>>);
                }

                if (error?.response?.status === 404) {
                    console.log(`No patient found for phone: ${normalizedPhone}`);
                    return;
                }

                console.error("Error fetching patient by phone:", error);
                toast.error("خطا در استعلام اطلاعات بیمار.");
            }
        },
        [
            setValue,
            firstNameField,
            lastNameField,
            addressField,
            nationalCodeField,
            patientIdField,
        ]
    );

    useEffect(() => {
        fetchPatient(debouncedPhone);
    }, [debouncedPhone, fetchPatient]);
}
