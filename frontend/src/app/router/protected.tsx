import { Navigate, RouteObject } from "react-router";

import AuthGuard from "@/middleware/auth-guard.tsx";
import RoleGuard from "@/middleware/role-guard.tsx";
import { UserRole } from "@/enum";
import { DynamicLayout } from "../layouts/DynamicLayout";
import { AppLayout } from "../layouts/AppLayout";

/**
 * Protected routes configuration
 */
const protectedRoutes: RouteObject = {
  id: "protected",
  // Component: AuthGuard,
  children: [
    // Dynamic Layout for main dashboard pages and exam flows
    {
      Component: DynamicLayout,
      children: [
        {
          index: true,
          element: <Navigate to="/dashboards/overview" />,
        },
        {
          path: "dashboards",
          children: [
            {
              index: true,
              element: <Navigate to="/dashboards/overview" />,
            },
            {
              path: "overview",
              lazy: async () => ({
                Component: (await import("@/app/pages/dashboards/overview"))
                  .default,
              }),
            },
          ],
        },

        // Admin Routes (فاز A)
        {
          path: "admin",
          element: <RoleGuard allowedRoles={[UserRole.ADMIN]} />,
          children: [
            {
              index: true,
              element: <Navigate to="/admin/users" />,
            },
            {
              path: "users",
              lazy: async () => ({
                Component: (await import("@/app/pages/admin/users")).default,
              }),
            },
            {
              path: "courses",
              lazy: async () => ({
                Component: (await import("@/app/pages/admin/courses")).default,
              }),
            },
          ],
        },

        // Teacher Routes (فاز B, C, E)
        {
          path: "teacher",
          element: <RoleGuard allowedRoles={[UserRole.TEACHER, UserRole.ADMIN]} />,
          children: [
            {
              index: true,
              element: <Navigate to="/teacher/courses" />,
            },
            {
              path: "courses",
              lazy: async () => ({
                Component: (await import("@/app/pages/teacher/courses")).default,
              }),
            },
            {
              path: "exams",
              lazy: async () => ({
                Component: (await import("@/app/pages/teacher/exams")).default,
              }),
            },
            {
              path: "question-bank",
              lazy: async () => ({
                Component: (await import("@/app/pages/teacher/question-bank"))
                  .default,
              }),
            },
            {
              path: "grading",
              lazy: async () => ({
                Component: (await import("@/app/pages/teacher/grading")).default,
              }),
            },
          ],
        },

        // Student Routes (فاز D)
        {
          path: "student",
          element: <RoleGuard allowedRoles={[UserRole.STUDENT, UserRole.ADMIN]} />,
          children: [
            {
              index: true,
              element: <Navigate to="/student/courses" />,
            },
            {
              path: "courses",
              lazy: async () => ({
                Component: (await import("@/app/pages/student/courses")).default,
              }),
            },
            {
              path: "exam/:id",
              lazy: async () => ({
                Component: (await import("@/app/pages/student/exam-take"))
                  .default,
              }),
            },
          ],
        },
      ],
    },

    // Settings Layout
    {
      Component: AppLayout,
      children: [
        {
          path: "settings",
          lazy: async () => ({
            Component: (await import("@/app/pages/settings/Layout")).default,
          }),
          children: [
            {
              index: true,
              element: <Navigate to="/settings/general" />,
            },
            {
              path: "general",
              lazy: async () => ({
                Component: (
                  await import("@/app/pages/settings/sections/General")
                ).default,
              }),
            },
            {
              path: "appearance",
              lazy: async () => ({
                Component: (
                  await import("@/app/pages/settings/sections/Appearance")
                ).default,
              }),
            },
            {
              path: "notifications",
              lazy: async () => ({
                Component: (
                  await import("@/app/pages/settings/sections/Notifications")
                ).default,
              }),
            },
            {
              path: "sessions",
              lazy: async () => ({
                Component: (
                  await import("@/app/pages/settings/sections/Sessions")
                ).default,
              }),
            },
          ],
        },
      ],
    },
  ],
};

export { protectedRoutes };
