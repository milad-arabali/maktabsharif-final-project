// Local Imports
import {MainPanel} from "@/app/layouts/MainLayout/Sidebar/MainPanel";
import {SidebarPanel} from "./SidebarPanel";
import {getNavigation} from "@/app/navigation";
import {useAuthContext} from "@/app/contexts/auth/context";

// ----------------------------------------------------------------------

export function Sidebar() {

    const {user} = useAuthContext();
    const role = user?.role ?? null;

    const navigation = getNavigation(role);

    return (
        <>
            <MainPanel
                nav={navigation}
                activeSegmentPath="/apps"
            />
            <SidebarPanel/>
        </>
    );
}
