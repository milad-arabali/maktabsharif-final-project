import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

const ROOT_SETTINGS = "/settings";
const path = (root: string, item: string) => `${root}${item}`;

export const settings: NavigationTree = {
  id: "settings",
  type: "root",
  path: ROOT_SETTINGS,
  title: "پروفایل",
  transKey: "nav.settings.settings",
  icon: "settings",
  roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
  childs: [
    {
      id: "settings.general",
      path: path(ROOT_SETTINGS, "/general"),
      type: "item",
      title: "پروفایل کاربری",
      transKey: "nav.settings.general",
      icon: "settings.general",
      roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
    },
  ],
};
