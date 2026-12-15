import { createContext, useContext } from "react";

export const ActivityContext = createContext({
  accessToken: "",
  joinedEvents: [],
  createdEvents: [],
});

export function useActivity() {
  return useContext(ActivityContext);
}
