import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

export const adminNavigation: NavigationTree = {
  id: "admin",
  type: "root",
  path: "/admin",
  title: "مدیریت سامانه",
  transKey: "nav.admin.admin",
  icon: "admin",
  roles: [UserRole.ADMIN],
  childs: [
    {
      id: "admin.users",
      path: "/admin/users",
      type: "item",
      title: "کاربران و اساتید",
      transKey: "nav.admin.users",
      icon: "admin.users",
      roles: [UserRole.ADMIN],
    },
    {
      id: "admin.admins",
      path: "/admin/admins",
      type: "item",
      title: "مدیریت مدیران",
      transKey: "nav.admin.admins",
      icon: "admin.admins",
      roles: [UserRole.ADMIN],
    },
    {
      id: "admin.courses",
      path: "/admin/courses",
      type: "item",
      title: "دوره‌ها (Course)",
      transKey: "nav.admin.courses",
      icon: "admin.courses",
      roles: [UserRole.ADMIN],
    },
  ],
};
