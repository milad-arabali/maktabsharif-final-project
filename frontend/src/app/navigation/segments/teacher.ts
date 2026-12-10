import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

export const teacherNavigation: NavigationTree = {
  id: "teacher",
  type: "root",
  path: "/teacher",
  title: "پنل استاد",
  icon: "teacher",
  roles: [UserRole.TEACHER, UserRole.ADMIN],
  childs: [
    {
      id: "teacher.courses",
      path: "/teacher/courses",
      type: "item",
      title: "دوره‌های من",
      icon: "teacher.courses",
      roles: [UserRole.TEACHER, UserRole.ADMIN],
    },
    {
      id: "teacher.exams",
      path: "/teacher/exams",
      type: "item",
      title: "آزمون‌ها",
      icon: "teacher.exams",
      roles: [UserRole.TEACHER, UserRole.ADMIN],
    },
    {
      id: "teacher.question-bank",
      path: "/teacher/question-bank",
      type: "item",
      title: "بانک سوالات",
      icon: "teacher.question-bank",
      roles: [UserRole.TEACHER, UserRole.ADMIN],
    },
    {
      id: "teacher.grading",
      path: "/teacher/grading",
      type: "item",
      title: "نمره‌دهی و نتایج",
      icon: "teacher.grading",
      roles: [UserRole.TEACHER, UserRole.ADMIN],
    },
  ],
};
