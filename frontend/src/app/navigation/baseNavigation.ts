import { UserRole } from "@/enum";
import { NavigationTree } from "@/types/navigation.ts";
import { adminNavigation } from "./segments/admin";
import { teacherNavigation } from "./segments/teacher";
import { studentNavigation } from "./segments/student";
import { settings } from "./segments/settings";

export const baseNavigationObj: Record<string, NavigationTree> = {
  dashboards: {
    id: "dashboards",
    type: "item",
    path: "/dashboards",
    title: "داشبورد",
    transKey: "nav.dashboards.dashboards",
    icon: "dashboards",
    roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
  },
  admin: adminNavigation,
  teacher: teacherNavigation,
  student: studentNavigation,
  settings: settings,
};

export const baseNavigation: NavigationTree[] = Array.from(
  Object.values(baseNavigationObj),
);
