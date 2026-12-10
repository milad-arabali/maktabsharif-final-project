// Import Dependencies
import {useEffect, useMemo, useState} from "react";
import {useLocation} from "react-router";

// Local Imports
import {useBreakpointsContext} from "@/app/contexts/breakpoint/context";
import {useSidebarContext} from "@/app/contexts/sidebar/context";
import {getNavigation} from "@/app/navigation";
import {useDidUpdate} from "@/hooks";
import {isRouteActive} from "@/utils/isRouteActive";
import {MainPanel} from "./MainPanel";
import {PrimePanel} from "./PrimePanel";
import {useAuthContext} from "@/app/contexts/auth/context";

// ----------------------------------------------------------------------

export type SegmentPath = string | undefined;

export function Sidebar() {
    const {pathname} = useLocation();
    const {name, lgAndDown} = useBreakpointsContext();
    const {isExpanded, close} = useSidebarContext();

    const {user} = useAuthContext();

    const role = user?.role ?? null;

    const navigation = useMemo(() => {
        return getNavigation(role);
    }, [role]);

    const [activeSegmentPath, setActiveSegmentPath] = useState<SegmentPath>();

    const currentSegment = useMemo(() => {
        return navigation.find((item) => item.path === activeSegmentPath);
    }, [activeSegmentPath, navigation]);

    useEffect(() => {
        const activePath = navigation.find((item) =>
            isRouteActive(item.path, pathname)
        )?.path;

        setActiveSegmentPath(activePath);
    }, [pathname, navigation]);

    useDidUpdate(() => {
        if (lgAndDown && isExpanded) close();
    }, [name]);

    return (
        <>
            <MainPanel
                nav={navigation}
                activeSegmentPath={activeSegmentPath}
                setActiveSegmentPath={setActiveSegmentPath}
            />

            <PrimePanel
                close={close}
                currentSegment={currentSegment}
                pathname={pathname}
            />
        </>
    );
}
