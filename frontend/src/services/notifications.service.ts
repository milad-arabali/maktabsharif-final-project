import apiClient from "../utils/axios";
import {NOTIFICATIONS} from "@/constants/rest.const.ts";
import {AppNotificationTypes, PushSubscriptionTypes} from "@/types/notifications.types.ts";

export const getNotifications = async (): Promise<AppNotificationTypes[]> => {
    const response = await apiClient.get<AppNotificationTypes[] | { content?: AppNotificationTypes[]; data?: AppNotificationTypes[] }>(NOTIFICATIONS.LIST);
    const body = response.data;
    if (Array.isArray(body)) {
        return body;
    }
    if (body && Array.isArray(body.content)) {
        return body.content;
    }
    if (body && Array.isArray(body.data)) {
        return body.data;
    }
    return [];
};

export const deleteNotification = async (id: string): Promise<void> => {
    await apiClient.delete(NOTIFICATIONS.DELETE(id));
};

export const clearNotifications = async (): Promise<void> => {
    await apiClient.delete(NOTIFICATIONS.CLEAR);
};

export const getVapidPublicKey = async (): Promise<string> => {
    const response = await apiClient.get<{ publicKey: string }>(NOTIFICATIONS.VAPID_PUBLIC_KEY);
    return response.data.publicKey;
};

export const savePushSubscription = async (data: PushSubscriptionTypes): Promise<void> => {
    await apiClient.post(NOTIFICATIONS.PUSH_SUBSCRIPTION, data);
};

export const deletePushSubscription = async (endpoint: string): Promise<void> => {
    await apiClient.delete(NOTIFICATIONS.PUSH_SUBSCRIPTION, {params: {endpoint}});
};
