import { UserRole } from "@/enum";

export const roleTranslations: Record<UserRole, string> = {
  [UserRole.ADMIN]: "مدیر سامانه",
  [UserRole.TEACHER]: "استاد",
  [UserRole.STUDENT]: "دانشجو",
};

export function getRoleLabel(role?: string | UserRole | null): string {
  if (!role) return "کاربر سامانه";
  const normalizedRole = role.toUpperCase() as UserRole;
  return roleTranslations[normalizedRole] || String(role);
}
