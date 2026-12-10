import { dashboards } from "./segments/dashboards";
import { adminNavigation } from "./segments/admin";
import { teacherNavigation } from "./segments/teacher";
import { studentNavigation } from "./segments/student";
import { settings } from "./segments/settings";
import { UserRole } from "@/enum";
import { NavigationTree } from "@/types/navigation.ts";

export const getNavigation = (role: UserRole | null): NavigationTree[] => {
  const allSegments = [
    dashboards,
    adminNavigation,
    teacherNavigation,
    studentNavigation,
    settings,
  ];

  // If no role is determined yet (e.g. dev/initial load without backend), show all menus
  if (!role) {
    return allSegments;
  }

  return allSegments
    .map((item) => {
      if (item.childs) {
        const filteredChilds = item.childs.filter((child) => {
          if (!child.roles || child.roles.length === 0) return true;
          return child.roles.includes(role);
        });

        return { ...item, childs: filteredChilds };
      }
      return item;
    })
    .filter((item) => {
      if (!item.roles || item.roles.length === 0) return true;
      return item.roles.includes(role);
    });
};
