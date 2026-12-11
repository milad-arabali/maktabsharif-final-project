import { Navigate, RouteObject } from "react-router";

import AuthGuard from "@/middleware/auth-guard.tsx";
import RoleGuard from "@/middleware/role-guard.tsx";
import { UserRole } from "@/enum";
import { DynamicLayout } from "../layouts/DynamicLayout";
import { AppLayout } from "../layouts/AppLayout";

const protectedRoutes: RouteObject = {
  id: "protected",
  Component: AuthGuard,
  children: [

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
          ],
        },
      ],
    },
  ],
};

export { protectedRoutes };
