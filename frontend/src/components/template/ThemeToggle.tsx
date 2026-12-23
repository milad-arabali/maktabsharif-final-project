import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useThemeContext } from "@/app/contexts/theme/context";
import { Button } from "@/components/ui";

export function ThemeToggle() {
  const { isDark, setThemeMode } = useThemeContext();

  return (
    <Button
      type="button"
      variant="flat"
      isIcon
      onClick={() => setThemeMode(isDark ? "light" : "dark")}
      className="size-9 rounded-full"
      title={isDark ? "حالت روشن" : "حالت تاریک"}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <SunIcon className="size-5 text-amber-400" />
      ) : (
        <MoonIcon className="size-5 text-gray-600 dark:text-dark-200" />
      )}
    </Button>
  );
}
