import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

export const adminNavigation: NavigationTree = {
  id: "admin",
  type: "root",
  path: "/admin",
  title: "مدیریت سامانه",
  icon: "admin",
  roles: [UserRole.ADMIN],
  childs: [
    {
      id: "admin.users",
      path: "/admin/users",
      type: "item",
      title: "کاربران و اساتید",
      icon: "admin.users",
      roles: [UserRole.ADMIN],
    },
    {
      id: "admin.admins",
      path: "/admin/admins",
      type: "item",
      title: "مدیریت مدیران",
      icon: "admin.admins",
      roles: [UserRole.ADMIN],
    },
    {
      id: "admin.courses",
      path: "/admin/courses",
      type: "item",
      title: "دوره‌ها (Course)",
      icon: "admin.courses",
      roles: [UserRole.ADMIN],
    },
  ],
};
