import clsx from "clsx";
import { useThemeContext } from "@/app/contexts/theme/context";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { ThemeToggle } from "@/components/template/ThemeToggle";
import { SidebarToggleBtn } from "@/components/shared/SidebarToggleBtn";
import { useAuthContext } from "@/app/contexts/auth/context.ts";
import { getRoleLabel } from "@/utils/role-translator";

export function Header() {
  const { cardSkin } = useThemeContext();
  const { user } = useAuthContext();

  return (
    <header
      className={clsx(
        "app-header transition-content sticky top-0 z-20 flex h-[65px] shrink-0 items-center " +
          "justify-between border-b border-gray-200 bg-white/80 px-(--margin-x) backdrop-blur-sm " +
          "dark:border-dark-600 backdrop-saturate-150",
        cardSkin === "shadow" ? "dark:bg-dark-750/80" : "dark:bg-dark-900/80",
      )}
    >
      <SidebarToggleBtn />
      <div className="flex items-center gap-2 ltr:-mr-1.5 rtl:-ml-1.5">
        <div className="mx-3 flex flex-col items-end justify-center ltr:ml-3 rtl:mr-3">
          <span className="dark:text-dark-50 text-sm font-medium text-gray-800">
            {user ? `${user.firstName} ${user.lastName}` : ""}
          </span>
          <span className="dark:text-dark-300 text-xs text-gray-500">
            {user?.role ? getRoleLabel(user.role) : ""}
          </span>
        </div>
        <ThemeToggle />
        <LanguageSelector />
      </div>
    </header>
  );
}
