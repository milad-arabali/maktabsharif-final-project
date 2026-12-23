import i18n from "@/i18n/config";
import { UserRole } from "@/enum";

export const roleTranslations: Record<UserRole, string> = {
  [UserRole.ADMIN]: "مدیر سامانه",
  [UserRole.TEACHER]: "استاد",
  [UserRole.STUDENT]: "دانشجو",
};

export function getRoleLabel(role?: string | UserRole | null): string {
  if (!role) return i18n.t("common.appName");
  const normalizedRole = role.toUpperCase() as UserRole;
  if (normalizedRole in roleTranslations) {
    return i18n.t(`common.roles.${normalizedRole}`);
  }
  return String(role);
}
