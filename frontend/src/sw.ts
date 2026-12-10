interface PushPayload {
    title: string;
    description: string;
    url: string;
}

interface NotificationData {
    url?: string;
}

const worker = self as unknown as ServiceWorkerGlobalScope;

worker.addEventListener("push", (event: PushEvent) => {
    const payload: PushPayload = {
        title: "سامانه آزمون آنلاین",
        description: "",
        url: "/",
    };

    try {
        if (event.data) {
            const parsed = event.data.json() as Partial<PushPayload>;
            payload.title = parsed.title || payload.title;
            payload.description = parsed.description || payload.description;
            payload.url = parsed.url || payload.url;
        }
    } catch {
        payload.description = event.data ? event.data.text() : "";
    }

    event.waitUntil(
        worker.registration.showNotification(payload.title || "سامانه آزمون آنلاین", {
            body: payload.description || "",
            icon: "/logo.png",
            badge: "/logo.png",
            lang: "fa",
            dir: "rtl",
            data: {url: payload.url || "/"},
        }),
    );
});

worker.addEventListener("notificationclick", (event: NotificationEvent) => {
    event.notification.close();
    const data = event.notification.data as NotificationData | undefined;
    const targetUrl = data?.url || "/";

    event.waitUntil(
        worker.clients.matchAll({type: "window", includeUncontrolled: true}).then((clientList) => {
            const existingClient = clientList.find((client): client is WindowClient =>
                client.url.startsWith(worker.location.origin),
            );
            if (existingClient) {
                if (typeof existingClient.navigate === "function") {
                    return existingClient.navigate(targetUrl).then((client) => (client ?? existingClient).focus());
                }
                return existingClient.focus();
            }
            return worker.clients.openWindow(targetUrl);
        }),
    );
});
