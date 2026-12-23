import { NavigationTree } from "@/types/navigation.ts";
import { UserRole } from "@/enum";

export const teacherNavigation: NavigationTree = {
  id: "teacher",
  type: "root",
  path: "/teacher",
  title: "پنل استاد",
  transKey: "nav.teacher.teacher",
  icon: "teacher",
  roles: [UserRole.TEACHER],
  childs: [
    {
      id: "teacher.courses",
      path: "/teacher/courses",
      type: "item",
      title: "دوره‌های من",
      transKey: "nav.teacher.courses",
      icon: "teacher.courses",
      roles: [UserRole.TEACHER],
    },
    {
      id: "teacher.exams",
      path: "/teacher/exams",
      type: "item",
      title: "آزمون‌ها",
      transKey: "nav.teacher.exams",
      icon: "teacher.exams",
      roles: [UserRole.TEACHER],
    },
    {
      id: "teacher.question-bank",
      path: "/teacher/question-bank",
      type: "item",
      title: "بانک سوالات",
      transKey: "nav.teacher.question-bank",
      icon: "teacher.question-bank",
      roles: [UserRole.TEACHER],
    },
    {
      id: "teacher.grading",
      path: "/teacher/grading",
      type: "item",
      title: "نمره‌دهی و نتایج",
      transKey: "nav.teacher.grading",
      icon: "teacher.grading",
      roles: [UserRole.TEACHER],
    },
  ],
};
