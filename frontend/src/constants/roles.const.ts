export const USER_ROLES = {
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
  STUDENT: "STUDENT",
} as const;

export type UserRoleType = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export enum UserRole {
  ADMIN = "ADMIN",
  TEACHER = "TEACHER",
  STUDENT = "STUDENT",
}

export const USER_STATUS = {
  PENDING: "PENDING",     // در انتظار تایید مدیر
  APPROVED: "APPROVED",   // تایید شده و فعال
  REJECTED: "REJECTED",   // رد شده
} as const;

export type UserStatusType = (typeof USER_STATUS)[keyof typeof USER_STATUS];
