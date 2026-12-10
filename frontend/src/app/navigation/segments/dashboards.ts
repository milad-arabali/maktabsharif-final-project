import {baseNavigationObj} from "../baseNavigation";
import {NavigationTree} from "@/types/navigation.ts";
import {UserRole} from "@/enum";


const ROOT_DASHBOARDS = "/dashboards";

const path = (root: string, item: string) => `${root}${item}`;

export const dashboards: NavigationTree = {
  ...baseNavigationObj["dashboards"],
  type: "root",
  childs: [
    {
      id: "dashboards.overview",
      path: path(ROOT_DASHBOARDS, "/overview"),
      type: "item",
      title: "overview",
      transKey: "nav.dashboards.overview",
      icon: "dashboards.overview",
      roles: [
        UserRole.ADMIN,
        UserRole.TEACHER,
        UserRole.STUDENT,
      ],
    },
  ],
};
