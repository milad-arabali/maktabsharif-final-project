import {
    deletePushSubscription,
    getVapidPublicKey,
    savePushSubscription,
} from "@/services/notifications.service.ts";

const SUBSCRIPTION_ENDPOINT_KEY = "anadarman.push.endpoint";
const LAST_SYNC_KEY = "anadarman.push.lastSync";
const RESYNC_INTERVAL_MS = 5 * 60 * 1000;

const urlBase64ToUint8Array = (value: string): Uint8Array => {
    const padding = "=".repeat((4 - (value.length % 4)) % 4);
    const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = window.atob(base64);
    const output = new Uint8Array(raw.length);
    for (let index = 0; index < raw.length; index += 1) {
        output[index] = raw.charCodeAt(index);
    }
    return output;
};

const isMobileDevice = (): boolean =>
    /android|iphone|ipad|ipod|mobile/i.test(window.navigator.userAgent);

const isSameApplicationServerKey = (
    subscription: PushSubscription,
    expectedKey: Uint8Array,
): boolean => {
    const existingBuffer = subscription.options?.applicationServerKey;
    if (!existingBuffer) {
        return true;
    }
    const existing = new Uint8Array(existingBuffer);
    if (existing.length !== expectedKey.length) {
        return false;
    }
    return existing.every((byte, index) => byte === expectedKey[index]);
};

export const registerPushSubscription = async (
    prompt = false,
    forceSync = true,
): Promise<void> => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        return;
    }

    try {
        let permission = Notification.permission;
        if (permission !== "granted") {
            if (isMobileDevice() && !prompt) {
                return;
            }
            permission = await Notification.requestPermission();
            if (permission !== "granted") {
                return;
            }
        }

        const lastSyncRaw = window.localStorage.getItem(LAST_SYNC_KEY);
        const lastSync = lastSyncRaw ? Number(lastSyncRaw) : 0;
        const hasStoredEndpoint = Boolean(window.localStorage.getItem(SUBSCRIPTION_ENDPOINT_KEY));
        if (!forceSync && hasStoredEndpoint && Date.now() - lastSync < RESYNC_INTERVAL_MS) {
            return;
        }

        await navigator.serviceWorker.register("/sw.js", {type: "module"});
        const registration = await navigator.serviceWorker.ready;

        const publicKey = await getVapidPublicKey();
        const applicationServerKey = urlBase64ToUint8Array(publicKey);

        let subscription = await registration.pushManager.getSubscription();
        if (subscription && !isSameApplicationServerKey(subscription, applicationServerKey)) {
            await subscription.unsubscribe().catch(() => false);
            subscription = null;
        }

        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: applicationServerKey as BufferSource,
            });
        }

        const json = subscription.toJSON();
        if (!json.keys?.p256dh || !json.keys.auth) {
            return;
        }

        await savePushSubscription({
            endpoint: subscription.endpoint,
            p256dh: json.keys.p256dh,
            auth: json.keys.auth,
        });
        window.localStorage.setItem(SUBSCRIPTION_ENDPOINT_KEY, subscription.endpoint);
        window.localStorage.setItem(LAST_SYNC_KEY, String(Date.now()));
    } catch (error) {
        console.warn("Failed to register push subscription:", error);
    }
};

export const unregisterPushSubscription = async (): Promise<void> => {
    const endpoint = window.localStorage.getItem(SUBSCRIPTION_ENDPOINT_KEY);
    if (!endpoint) {
        return;
    }
    try {
        await deletePushSubscription(endpoint);
    } catch {
        // logout should continue when the subscription is already gone
    } finally {
        window.localStorage.removeItem(SUBSCRIPTION_ENDPOINT_KEY);
        window.localStorage.removeItem(LAST_SYNC_KEY);
    }
};
