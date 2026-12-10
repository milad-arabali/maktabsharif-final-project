export interface AppNotificationTypes {
    id: string;
    title: string;
    description: string;
    type: "PATIENT_LEAD" | "APPOINTMENT_CREATED" | "APPOINTMENT_CONFIRMED";
    referenceId?: string | null;
    url?: string | null;
    createdAt?: string;
}

export interface PushSubscriptionTypes {
    endpoint: string;
    p256dh: string;
    auth: string;
}
