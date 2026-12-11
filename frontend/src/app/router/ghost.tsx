import { RouteObject } from "react-router";
import GhostGuard from "@/middleware/ghost-guard.tsx";

const ghostRoutes: RouteObject = {
  id: "ghost",
  Component: GhostGuard,
  children: [
    {
      path: "login",
      lazy: async () => ({
        Component: (await import("@/app/pages/Auth")).default,
      }),
    },
    {
      path: "register",
      lazy: async () => ({
        Component: (await import("@/app/pages/Auth/Register")).default,
      }),
    },
  ],
};

export { ghostRoutes };
