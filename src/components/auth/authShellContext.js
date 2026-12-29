import { createContext, useContext } from "react";

export const AuthShellContext = createContext({
  hasShell: false,
  isDark: false,
  onToggleTheme: () => {},
});

export function useAuthShell() {
  return useContext(AuthShellContext);
}
