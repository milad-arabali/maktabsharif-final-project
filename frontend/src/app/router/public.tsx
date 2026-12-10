import {RouteObject} from "react-router";

/**
 * Public routes configuration
 * These routes are accessible without authentication
 */
const publicRoutes: RouteObject = {
    id: "public",
    children: [],
};

export {publicRoutes};
