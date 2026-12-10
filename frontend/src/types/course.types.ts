import { UserRoleType, UserStatusType } from "@/constants/roles.const";
import { User } from "./user.types";

export interface Course {
  id: number;
  title: string;
  courseCode: string;
  startDate: string;
  endDate: string;
  description?: string;
  teacher?: User | null;
  studentCount?: number;
  students?: User[];
}

export interface CoursePayload {
  title: string;
  courseCode: string;
  startDate: string;
  endDate: string;
  description?: string;
  teacherId?: number | null;
}

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  nationalCode?: string;
  role?: UserRoleType;
  status?: UserStatusType;
}
