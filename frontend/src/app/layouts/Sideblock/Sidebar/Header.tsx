// Import Dependencies
import {Link} from "react-router";
import {ChevronLeftIcon} from "@heroicons/react/24/outline";

// Local Imports
import {Button} from "@/components/ui";
import {useSidebarContext} from "@/app/contexts/sidebar/context";
import logoImage from '@/assets/logo.png'

// ----------------------------------------------------------------------

export function Header() {
    const {close} = useSidebarContext();
    return (
        <header
            className="relative flex h-[61px] shrink-0 items-center justify-between ltr:pl-6 ltr:pr-3 rtl:pl-3 rtl:pr-6">
            <div className="flex items-center justify-start gap-3 pt-2">
                <Link to="/">
                    <img src={logoImage} alt="سامانه آزمون آنلاین" className="size-10 object-contain" />
                </Link>

                <h2 className="text-base font-bold leading-none text-gray-800 dark:text-dark-50">
                    سامانه آزمون آنلاین
                </h2>
            </div>
            <div className="pt-5 xl:hidden">
                <Button
                    onClick={close}
                    variant="flat"
                    isIcon
                    className="size-6 rounded-full"
                >
                    <ChevronLeftIcon className="size-5 rtl:rotate-180"/>
                </Button>
            </div>
        </header>
    );
}
