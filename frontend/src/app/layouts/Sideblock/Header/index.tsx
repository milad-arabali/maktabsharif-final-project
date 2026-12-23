import clsx from "clsx";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { ThemeToggle } from "@/components/template/ThemeToggle";
import { SidebarToggleBtn } from "@/components/shared/SidebarToggleBtn";
import { Profile } from "../Profile";
import { useThemeContext } from "@/app/contexts/theme/context";
import { useAuthContext } from "@/app/contexts/auth/context.ts";
import { getRoleLabel } from "@/utils/role-translator";

export function Header() {
  const { cardSkin } = useThemeContext();
  const { user } = useAuthContext();

  return (
    <header
      className={clsx(
        "app-header transition-content sticky top-0 z-20 flex h-[65px] items-center justify-between border-b border-gray-200 bg-white/80 px-(--margin-x) backdrop-blur-sm backdrop-saturate-150 dark:border-dark-600",
        cardSkin === "bordered" ? "dark:bg-dark-900/80" : "dark:bg-dark-700/80",
      )}
    >
      <div className="contents xl:hidden">
        <SidebarToggleBtn />
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <div className="flex flex-col items-end justify-center mx-2">
          <span className="text-sm font-medium text-gray-800 dark:text-dark-50">
            {user ? `${user.firstName} ${user.lastName}` : ""}
          </span>
          <span className="text-xs text-gray-500 dark:text-dark-300">
            {user?.role ? getRoleLabel(user.role) : ""}
          </span>
        </div>
        <ThemeToggle />
        <LanguageSelector />
        <Profile />
      </div>
    </header>
  );
}
