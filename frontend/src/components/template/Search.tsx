// Import Dependencies
import {Dialog, DialogPanel, Transition, TransitionChild,} from "@headlessui/react";
import {Fragment, useMemo, useRef} from "react";
import {
    ChatBubbleBottomCenterIcon,
    ChevronRightIcon,
    CloudIcon,
    CurrencyDollarIcon,
    MagnifyingGlassIcon,
    RocketLaunchIcon,
    ShoppingBagIcon,
    ViewColumnsIcon,
} from "@heroicons/react/24/outline";
import {Link} from "react-router";
import {useHotkeys} from "react-hotkeys-hook";

// Local Imports
import {Avatar, Button, Input} from "@/components/ui";
import {useDisclosure, useFuse} from "@/hooks";
import {useThemeContext} from "@/app/contexts/theme/context";
import {createScopedKeydownHandler} from "@/utils/dom/createScopedKeydownHandler";
import {getNavigation} from "@/app/navigation";
import {Highlight} from "@/components/shared/Highlight";
import {settings} from "@/app/navigation/segments/settings";
import {ColorType} from "@/constants/app";
import {NavigationTree} from "@/types/navigation.ts";
import {useAuthContext} from "@/app/contexts/auth/context";

// ----------------------------------------------------------------------

interface PopularSearchItem {
    id: string;
    Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    title: string;
    color: ColorType;
    to: string;
}

interface SearchResult {
    item: NavigationTree;
    refIndex: number;
}

interface SearchProps {
    renderButton?: (openFn: () => void) => React.ReactNode;
}

interface SearchDialogProps {
    isOpen?: boolean;
    close: () => void;
}

// ----------------------------------------------------------------------

const popular: PopularSearchItem[] = [
    {
        id: "0",
        Icon: RocketLaunchIcon,
        title: "مستندات",
        color: "primary",
        to: "/docs/getting-started",
    },
    {
        id: "1",
        Icon: ViewColumnsIcon,
        title: "کانبان",
        color: "success",
        to: "/apps/kanban",
    },
    {
        id: "2",
        Icon: CurrencyDollarIcon,
        title: "آنالیز",
        color: "warning",
        to: "/dashboards/crm-analytics",
    },
    {
        id: "3",
        Icon: ChatBubbleBottomCenterIcon,
        title: "گفتگو",
        color: "info",
        to: "/apps/chat",
    },
    {
        id: "4",
        Icon: CloudIcon,
        title: "مدیریت فایل",
        color: "error",
        to: "/apps/filemanager",
    },
    {
        id: "5",
        Icon: ShoppingBagIcon,
        title: "سفارش‌ها",
        color: "info",
        to: "/dashboards/orders",
    },
    {
        id: "6",
        Icon: CurrencyDollarIcon,
        title: "فروش",
        color: "success",
        to: "/dashboards/sales",
    },
];

// ----------------------------------------------------------------------

export function Search({renderButton}: SearchProps) {
    const [isOpen, {open, close}] = useDisclosure(false);

    useHotkeys("/", () => open(), {
        ignoreModifiers: true,
        preventDefault: true,
    });

    return (
        <>
            <Transition appear show={isOpen} as={Fragment}>
                <Dialog
                    as="div"
                    className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden sm:px-5 sm:py-6"
                    onClose={close}
                >
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div
                            className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity dark:bg-black/30"/>
                    </TransitionChild>

                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0 scale-95"
                        enterTo="opacity-100 scale-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100 scale-100"
                        leaveTo="opacity-0 scale-95"
                    >
                        <DialogPanel
                            className="dark:bg-dark-700 relative flex h-full w-full max-w-lg origin-bottom flex-col bg-white transition-all duration-300 sm:max-h-[600px] sm:rounded-lg">
                            <SearchDialog close={close}/>
                        </DialogPanel>
                    </TransitionChild>
                </Dialog>
            </Transition>

            {renderButton ? renderButton(open) : null}
        </>
    );
}

// ----------------------------------------------------------------------

export function SearchDialog({close}: SearchDialogProps) {
    const {isDark} = useThemeContext();
    const {user} = useAuthContext();

    const role = user?.role ?? null;
    const navigation = getNavigation(role);

    const data = useMemo(() => {
        return flattenNav([...navigation, settings]);
    }, [navigation]);

    const searchInputId = useRef(
        `search-input-${Math.random().toString(36).substring(2, 11)}`
    ).current;

    const {result, query, setQuery} = useFuse(data, {
        keys: ["title"],
        threshold: 0.2,
        matchAllOnEmptyQuery: false,
    });

    return (
        <div data-search-wrapper className="flex flex-col overflow-hidden">
            <div className="dark:bg-dark-800 rounded-t-lg bg-gray-200 py-2 lg:py-3">
                <div className="flex items-center justify-between pr-4 pl-2 rtl:pr-2 rtl:pl-4">
                    <Input
                        id={searchInputId}
                        placeholder="اینجا جستجو کنید..."
                        value={query}
                        data-search-item
                        onChange={(e) => setQuery(e.target.value)}
                        classNames={{root: "flex-1", input: "border-none"}}
                        prefix={<MagnifyingGlassIcon className="size-5"/>}
                        onKeyDown={createScopedKeydownHandler({
                            siblingSelector: "[data-search-item]",
                            parentSelector: "[data-search-wrapper]",
                            activateOnFocus: false,
                            loop: true,
                            orientation: "vertical",
                        })}
                    />
                    <Button
                        onClick={close}
                        variant={isDark ? "filled" : "outlined"}
                        className="px-3 py-1.5 text-xs"
                    >
                        خروج
                    </Button>
                </div>
            </div>

            {/* Popular */}
            {result.length === 0 && query === "" && (
                <div className="mt-4">
                    <h3 className="px-4">جستجوهای محبوب</h3>
                    <div className="mt-3 flex flex-wrap gap-3.5 px-4">
                        {popular.map(({id, to, Icon, title, color}) => (
                            <Link key={id} to={to} onClick={close} className="w-14 text-center">
                                <Avatar size={12} initialColor={color}>
                                    <Icon className="size-5 stroke-2"/>
                                </Avatar>
                                <p className="mt-1.5 text-xs">{title}</p>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* No result */}
            {result.length === 0 && query !== "" && (
                <div className="py-4 px-4">
                    <h3>نتیجه‌ای پیدا نشد</h3>
                </div>
            )}

            {/* Results */}
            {result.length > 0 && (
                <div className="py-4 px-4 space-y-3">
                    <h3>نتایج جستجو</h3>

                    {result.map(({item, refIndex}: SearchResult) => (
                        <Link
                            key={refIndex}
                            to={item.path || "#"}
                            onClick={close}
                            className="flex justify-between rounded-lg bg-gray-100 px-2.5 py-2"
                        >
                            <span>
                                <Highlight query={query}>
                                    {item.title || ""}
                                </Highlight>
                            </span>
                            <ChevronRightIcon className="size-4.5"/>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

// ----------------------------------------------------------------------

function flattenNav(items: NavigationTree[]): NavigationTree[] {
    let flat: NavigationTree[] = [];

    items.forEach((item) => {
        if (item.path && item.type !== "collapse") {
            const {transKey, ...rest} = item;
            flat.push(rest);
        }
        if (item.childs) {
            flat = flat.concat(flattenNav(item.childs));
        }
    });

    return flat;
}
