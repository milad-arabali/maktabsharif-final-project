import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

export const studentNavigation: NavigationTree = {
  id: "student",
  type: "root",
  path: "/student",
  title: "پنل دانشجو",
  icon: "student",
  roles: [UserRole.STUDENT, UserRole.ADMIN],
  childs: [
    {
      id: "student.courses",
      path: "/student/courses",
      type: "item",
      title: "دوره‌های من و آزمون‌ها",
      icon: "student.courses",
      roles: [UserRole.STUDENT, UserRole.ADMIN],
    },
  ],
};
