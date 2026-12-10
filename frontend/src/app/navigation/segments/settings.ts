import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

const ROOT_SETTINGS = "/settings";
const path = (root: string, item: string) => `${root}${item}`;

export const settings: NavigationTree = {
  id: "settings",
  type: "root",
  path: ROOT_SETTINGS,
  title: "Settings",
  transKey: "nav.settings.settings",
  icon: "settings",
  roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
  childs: [
    {
      id: "settings.general",
      path: path(ROOT_SETTINGS, "/general"),
      type: "item",
      title: "General",
      transKey: "nav.settings.general",
      icon: "settings.general",
      roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      id: "settings.appearance",
      path: path(ROOT_SETTINGS, "/appearance"),
      type: "item",
      title: "Appearance",
      transKey: "nav.settings.appearance",
      icon: "settings.appearance",
      roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      id: "settings.notifications",
      path: path(ROOT_SETTINGS, "/notifications"),
      type: "item",
      title: "Notifications",
      transKey: "nav.settings.notifications",
      icon: "settings.notifications",
      roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      id: "settings.sessions",
      path: path(ROOT_SETTINGS, "/sessions"),
      type: "item",
      title: "Sessions",
      transKey: "nav.settings.sessions",
      icon: "settings.sessions",
      roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
    },
  ],
};
