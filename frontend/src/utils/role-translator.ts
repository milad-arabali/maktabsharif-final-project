import { UserRole } from "@/enum";

export const roleTranslations: Record<UserRole, string> = {
  [UserRole.DOCTOR]: "پزشک",
  [UserRole.NURSE]: "پرستار",
  [UserRole.PARAMEDIC]: "بهیار / تکنسین فوریت‌ها",
  [UserRole.SECRETARY]: "منشی",
  [UserRole.ADMIN]: "مدیر سیستم",
};

export function getRoleLabel(role?: string | UserRole | null): string {
  if (!role) return "کاربر سامانه";
  const normalizedRole = role.toUpperCase() as UserRole;
  return roleTranslations[normalizedRole] || role;
}
