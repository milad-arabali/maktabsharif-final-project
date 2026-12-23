import { ReactNode, useEffect, useReducer } from "react";
import { AuthContextType, AuthProvider as AuthContext } from "./context";
import { getCurrentUser, loginUser, logoutUser } from "@/services/auth.service";
import { LoginCredentials, User } from "@/types/user.types";

interface AuthAction {
  type: "INITIALIZE" | "LOGIN_REQUEST" | "LOGIN_SUCCESS" | "LOGIN_ERROR" | "LOGOUT";
  payload?: Partial<AuthContextType>;
}

const initialState: AuthContextType = {
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,
  errorMessage: null,
  user: null,
  login: async () => {},
  logout: async () => {},
  updateUser: () => {},
};

const reducerHandlers: Record<
  AuthAction["type"],
  (state: AuthContextType, action: AuthAction) => AuthContextType
> = {
  INITIALIZE: (state, action) => ({
    ...state,
    isAuthenticated: action.payload?.isAuthenticated ?? false,
    isInitialized: true,
    isLoading: false,
    user: action.payload?.user ?? null,
  }),
  LOGIN_REQUEST: (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  }),
  LOGIN_SUCCESS: (state, action) => ({
    ...state,
    isAuthenticated: true,
    isLoading: false,
    errorMessage: null,
    user: action.payload?.user ?? null,
  }),
  LOGIN_ERROR: (state, action) => ({
    ...state,
    isAuthenticated: false,
    isLoading: false,
    errorMessage: action.payload?.errorMessage ?? null,
  }),
  LOGOUT: (state) => ({
    ...state,
    isAuthenticated: false,
    isLoading: false,
    user: null,
  }),
};

function authReducer(state: AuthContextType, action: AuthAction): AuthContextType {
  const handler = reducerHandlers[action.type];
  return handler ? handler(state, action) : state;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const user = await getCurrentUser();
        if (isMounted) {
          dispatch({
            type: "INITIALIZE",
            payload: {
              isAuthenticated: true,
              user: user as any,
            },
          });
        }
      } catch {
        if (isMounted) {
          dispatch({
            type: "INITIALIZE",
            payload: {
              isAuthenticated: false,
              user: null,
            },
          });
        }
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    dispatch({ type: "LOGIN_REQUEST" });
    try {
      const user = await loginUser(credentials);

      const currentUser = user || (await getCurrentUser());
      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          user: currentUser as any,
        },
      });
    } catch (err: any) {
      dispatch({
        type: "LOGIN_ERROR",
        payload: {
          errorMessage: err.message || "ورود ناموفق بود.",
        },
      });
      throw err;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.warn("Logout error:", err);
    } finally {
      dispatch({ type: "LOGOUT" });
      window.location.href = "/login";
    }
  };

  const updateUser = (updatedUser: User) => {
    dispatch({
      type: "LOGIN_SUCCESS",
      payload: {
        user: updatedUser,
      },
    });
  };

  return (
    <AuthContext
      value={{
        ...state,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext>
  );
}
