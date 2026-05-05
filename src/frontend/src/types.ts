// Shared TypeScript types for KitchenMap Scheduler

export type Availability = "Available" | "Pending" | "Unavailable";

export type UserRole = "Owner" | "Manager" | "Employee";

export type ScheduleStatus = "Draft" | "Published";

export type StationType =
  | "grill"
  | "fryer"
  | "prep"
  | "expo"
  | "dish"
  | "salad"
  | "bar"
  | "custom";

export interface Restaurant {
  id: string;
  name: string;
  ownerId: string;
  createdAt: number;
}

export interface Employee {
  id: string;
  restaurantId: string;
  name: string;
  role: string;
  skills: string[];
  availability: Availability;
  photoUrl?: string;
  hourlyRate?: number;
  userId?: string;
  createdAt: number;
}

export interface Station {
  id: string;
  stationLabel: string;
  type: StationType;
  icon: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
}

export interface KitchenLayout {
  id: string;
  restaurantId: string;
  name: string;
  stations: Station[];
  backgroundImageUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Assignment {
  employeeId: string;
  stationId: string;
  note?: string;
}

export interface Schedule {
  id: string;
  restaurantId: string;
  layoutId: string;
  name: string;
  date: string;
  shift: string;
  status: ScheduleStatus;
  assignments: Assignment[];
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  name: string;
  role: UserRole;
  restaurantId?: string;
}

export interface ShiftOption {
  value: string;
  label: string;
}

export const SHIFT_OPTIONS: ShiftOption[] = [
  { value: "morning", label: "Morning (6am–2pm)" },
  { value: "lunch", label: "Lunch (11am–4pm)" },
  { value: "afternoon", label: "Afternoon (2pm–8pm)" },
  { value: "dinner", label: "Dinner (4pm–11pm)" },
  { value: "closing", label: "Closing (8pm–2am)" },
  { value: "all_day", label: "All Day" },
];

export const STATION_TYPE_ICONS: Record<StationType, string> = {
  grill: "🔥",
  fryer: "🍳",
  prep: "🔪",
  expo: "📋",
  dish: "🍽️",
  salad: "🥗",
  bar: "🍺",
  custom: "⭐",
};

export const AVAILABILITY_CONFIG: Record<
  Availability,
  { color: string; label: string; dotClass: string }
> = {
  Available: {
    color: "text-success",
    label: "Available",
    dotClass: "bg-success",
  },
  Pending: {
    color: "text-warning",
    label: "Pending",
    dotClass: "bg-warning",
  },
  Unavailable: {
    color: "text-destructive",
    label: "Unavailable",
    dotClass: "bg-destructive",
  },
};
