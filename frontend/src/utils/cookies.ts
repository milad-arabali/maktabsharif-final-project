import Cookies from 'js-cookie';

const AUTH_TOKEN_COOKIE_NAME = "accessToken";

export const setAuthTokenCookie = (token: string): void => {
    Cookies.set(AUTH_TOKEN_COOKIE_NAME, token, {expires: 7, path: '/'});
};

export const getAuthTokenCookie = (): string | null => {
    const token = Cookies.get(AUTH_TOKEN_COOKIE_NAME);
    return token || null;
};

export const removeAuthTokenCookie = (): void => {
    Cookies.remove(AUTH_TOKEN_COOKIE_NAME, {path: '/'});
};
