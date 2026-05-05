import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Restaurant, UserProfile } from "./types";

interface AppState {
  currentRestaurant: Restaurant | null;
  currentUser: UserProfile | null;
  theme: "dark" | "light";
  setCurrentRestaurant: (restaurant: Restaurant | null) => void;
  setCurrentUser: (user: UserProfile | null) => void;
  setTheme: (theme: "dark" | "light") => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentRestaurant: null,
      currentUser: null,
      theme: "light",
      setCurrentRestaurant: (restaurant) =>
        set({ currentRestaurant: restaurant }),
      setCurrentUser: (user) => set({ currentUser: user }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "kitchenmap-store",
      partialize: (state) => ({
        theme: state.theme,
        currentRestaurant: state.currentRestaurant,
      }),
    },
  ),
);
