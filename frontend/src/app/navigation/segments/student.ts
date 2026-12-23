import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

export const studentNavigation: NavigationTree = {
  id: "student",
  type: "root",
  path: "/student",
  title: "پنل دانشجو",
  transKey: "nav.student.student",
  icon: "student",
  roles: [UserRole.STUDENT],
  childs: [
    {
      id: "student.courses",
      path: "/student/courses",
      type: "item",
      title: "دوره‌های من و آزمون‌ها",
      transKey: "nav.student.courses",
      icon: "student.courses",
      roles: [UserRole.STUDENT],
    },
  ],
};
