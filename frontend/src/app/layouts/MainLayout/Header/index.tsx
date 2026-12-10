// Import Dependencies
import clsx from "clsx";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import SearchIcon from "@/assets/dualicons/search.svg?react";

// Local Imports
import { useThemeContext } from "@/app/contexts/theme/context";
import { Search } from "@/components/template/Search";
import { Button } from "@/components/ui";
import { Notifications } from "@/components/template/Notifications";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { SidebarToggleBtn } from "@/components/shared/SidebarToggleBtn";
import { useAuthContext } from "@/app/contexts/auth/context.ts";
import { InstallPromptModal } from "@/components/modal/install-prompt/install-prompt-modal.tsx";
import { DevicePhoneMobileIcon } from "@heroicons/react/16/solid";

// ----------------------------------------------------------------------

function SlashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="20"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="none"
        stroke="currentColor"
        d="M3.5.5h12c1.7 0 3 1.3 3 3v13c0 1.7-1.3 3-3 3h-12c-1.7 0-3-1.3-3-3v-13c0-1.7 1.3-3 3-3z"
        opacity="0.4"
      />
      <path fill="currentColor" d="M11.8 6L8 15.1h-.9L10.8 6h1z" />
    </svg>
  );
}

export function Header() {
  const { cardSkin } = useThemeContext();
  const { user } = useAuthContext();
  const userInfo = user;
  const [isInstallOpen, setIsInstallOpen] = useState<boolean>(false);

  return (
    <>
      <header
        className={clsx(
          "app-header transition-content sticky top-0 z-20 flex h-[65px] shrink-0 items-center " +
            "justify-between border-b border-gray-200 bg-white/80 px-(--margin-x) backdrop-blur-sm" +
            "dark:border-dark-600 backdrop-saturate-150",
          cardSkin === "shadow" ? "dark:bg-dark-750/80" : "dark:bg-dark-900/80",
        )}
      >
        <SidebarToggleBtn />
        <div className="flex items-center gap-2 ltr:-mr-1.5 rtl:-ml-1.5">
          <Button
            onClick={() => setIsInstallOpen(true)}
            variant="flat"
            className="text-xs-plus h-8 gap-1.5 rounded-full bg-teal-50 px-3 font-medium text-teal-600 hover:bg-teal-100 dark:bg-teal-950/40 dark:text-teal-400 dark:hover:bg-teal-900/50"
            title="نصب نسخه اپلیکیشن"
            aria-label="نصب اپلیکیشن"
          >
            <DevicePhoneMobileIcon className="size-4" />
            <span>نصب اپلیکیشن</span>
          </Button>

          <Search
            renderButton={(open) => (
              <>
                <Button
                  onClick={open}
                  unstyled
                  className="text-xs-plus dark:border-dark-500 dark:hover:border-dark-400 h-8 w-64 justify-between gap-2 rounded-full border border-gray-200 px-3 hover:border-gray-400 max-sm:hidden"
                >
                  <div className="flex items-center gap-2">
                    <MagnifyingGlassIcon className="size-4" />
                    <span className="dark:text-dark-300 text-gray-400">
                      اینجا جستجو کنید...
                    </span>
                  </div>
                  <SlashIcon />
                </Button>

                <div className="mx-3 flex flex-col items-end justify-center ltr:ml-3 rtl:mr-3">
                  <span className="dark:text-dark-50 text-sm font-medium text-gray-800">
                    {userInfo?.firstname} {userInfo?.lastname}
                  </span>
                  <span className="dark:text-dark-300 text-xs text-gray-500">
                    {userInfo?.phoneNumber}
                  </span>
                </div>

                <Button
                  onClick={open}
                  variant="flat"
                  isIcon
                  className="relative size-9 rounded-full sm:hidden"
                >
                  <SearchIcon className="dark:text-dark-100 size-6 text-gray-900" />
                </Button>
              </>
            )}
          />
          <Notifications />
          <LanguageSelector />
        </div>
      </header>

      <InstallPromptModal
        forceOpen={isInstallOpen}
        onClose={() => setIsInstallOpen(false)}
      />
    </>
  );
}
