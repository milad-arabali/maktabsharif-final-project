import {NavigationType} from "@/constants/app.ts";
import {UserRole} from "@/enum";

export interface NavigationTree {
    id: string;
    type: NavigationType;
    path?: string;
    title?: string;
    transKey?: string;
    icon?: string;
    childs?: NavigationTree[];
    roles?: UserRole[];

}
