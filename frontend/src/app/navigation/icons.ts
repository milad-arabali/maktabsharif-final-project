import { ElementType } from "react";
import {
  BellAlertIcon,
  CubeIcon,
  ShieldCheckIcon,
  UserIcon as HiUserIcon,
} from "@heroicons/react/24/outline";
import { TbCoins, TbDevices, TbPalette } from "react-icons/tb";

import DashboardsIcon from "@/assets/dualicons/dashboards.svg?react";
import StatisticIcon from "@/assets/nav-icons/statistic.svg?react";
import SettingIcon from "@/assets/dualicons/setting.svg?react";
import UserGroupIcon from "@/assets/nav-icons/people.svg?react";
import CourseIcon from "@/assets/nav-icons/doc.svg?react";
import TeacherIcon from "@/assets/nav-icons/teacher.svg?react";
import StudentIcon from "@/assets/nav-icons/student.svg?react";
import ExamIcon from "@/assets/nav-icons/checkbox.svg?react";
import QuestionIcon from "@/assets/nav-icons/question.svg?react";
import GradingIcon from "@/assets/nav-icons/check-double.svg?react";

export const navigationIcons: Record<string, ElementType> = {
  dashboards: DashboardsIcon,
  settings: SettingIcon,
  "dashboards.overview": StatisticIcon,
  "settings.general": HiUserIcon,
  "settings.appearance": TbPalette,
  "settings.billing": TbCoins,
  "settings.notifications": BellAlertIcon,
  "settings.applications": CubeIcon,
  "settings.sessions": TbDevices,

  admin: UserGroupIcon,
  "admin.users": UserGroupIcon,
  "admin.admins": ShieldCheckIcon,
  "admin.courses": CourseIcon,

  teacher: TeacherIcon,
  "teacher.courses": CourseIcon,
  "teacher.exams": ExamIcon,
  "teacher.question-bank": QuestionIcon,
  "teacher.grading": GradingIcon,

  student: StudentIcon,
  "student.courses": CourseIcon,
};
