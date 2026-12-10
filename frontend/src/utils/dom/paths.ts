/**
 * این فایل فقط شامل مسیرهای URL برنامه هست و هیچ منطق مسیریابی (routing logic) نداره.
 * این مسیرها می‌تونن برای Link ها، فرم‌ها، یا هر جایی که نیاز به ارجاع به یک URL هست استفاده بشن.
 */

export const paths = {
    generalSettings: {
        index: "/general-settings",
        paymentMethods: {
            index: "/general-settings/payment-methods",
            add: "/general-settings/payment-methods/add",
        },
        medicalServices: {
            index: "/general-settings/medical-services",
            add: "/general-settings/medical-services/add",
        },
        manageSecretaries: {
            index: "/general-settings/manage-secretaries",
            edit: "/general-settings/manage-secretaries/edit",
        },
        manageNurses: {
            index: "/general-settings/manage-nurses",
            edit: "/general-settings/manage-nurses/edit",
        },
        manageParamedics: {
            index: "/general-settings/manage-paramedics",
            edit: "/general-settings/manage-paramedics/edit",
        },
        manageDoctors: {
            index: "/general-settings/manage-doctors",
            edit: "/general-settings/manage-doctors/edit",
        },
        manager: {
            index: "/general-settings/managers",
            edit: "/general-settings/managers/edit",
        },

    },
    patients: {
        index: "/patients",
        PatientOrderHistory: {
            index: "/patients/patients-order-history",
        },
        list:{
            index: "/patients/all-patients-list",
        }
    },
    registrationAndManagement: {
        index: "/registration-and-management",
        patient: {
            index: "/registration-and-management/register-patient",
        },
        appointment: {
            index: "/registration-and-management/register-appointment",
        },
    }

};
