import { useAppStore } from "../store";
import type { Restaurant } from "../types";

export function useRestaurant() {
  const currentRestaurant = useAppStore((s) => s.currentRestaurant);
  const setCurrentRestaurant = useAppStore((s) => s.setCurrentRestaurant);

  const selectRestaurant = (restaurant: Restaurant | null) => {
    setCurrentRestaurant(restaurant);
  };

  return {
    currentRestaurant,
    selectRestaurant,
    restaurantId: currentRestaurant?.id ?? null,
  };
}
