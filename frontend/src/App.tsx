// Import Dependencies
import { RouterProvider } from "react-router";

// Local Imports
import { AuthProvider } from "@/app/contexts/auth/Provider";
import { BreakpointProvider } from "@/app/contexts/breakpoint/Provider";
import { LocaleProvider } from "@/app/contexts/locale/Provider";
import { SidebarProvider } from "@/app/contexts/sidebar/Provider";
import { ThemeProvider } from "@/app/contexts/theme/Provider";
import router from "./app/router/router";
import { queryClient } from "@/configs/queryClientConfig.ts";
import { QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { persistor, store } from "@/store/store.ts";
import { PersistGate } from "redux-persist/integration/react";
import { useEffect } from "react";
import { toast } from "sonner";
import { InstallPromptModal } from "@/components/modal/install-prompt/install-prompt-modal.tsx";

// ----------------------------------------------------------------------

function App() {
  useEffect(() => {
    const message = localStorage.getItem("toastMessage");
    if (message) {
      toast.success(message, { duration: 5000 });
      localStorage.removeItem("toastMessage");
    }
  }, []);

  return (
    <AuthProvider>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <ThemeProvider>
            <LocaleProvider>
              <QueryClientProvider client={queryClient}>
                <BreakpointProvider>
                  <SidebarProvider>
                    <RouterProvider router={router} />
                  </SidebarProvider>
                </BreakpointProvider>
              </QueryClientProvider>
              <InstallPromptModal />
            </LocaleProvider>
          </ThemeProvider>
        </PersistGate>
      </Provider>
    </AuthProvider>
  );
}

export default App;
