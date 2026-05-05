import { createActor } from "@/backend";
import type { KitchenLayout, RestaurantId, Schedule } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ChefHat, MapPin } from "lucide-react";
import { useState } from "react";
import { PortalCanvas } from "../components/PortalCanvas";
import { useAuth } from "../hooks/use-auth";
import { useListMyRestaurants } from "../hooks/useQueries";
import { useAppStore } from "../store";
import { SHIFT_OPTIONS } from "../types";

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useGetMySchedules(restaurantId: RestaurantId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Schedule[]>({
    queryKey: ["portalSchedules", restaurantId?.toString()],
    queryFn: async () => {
      if (!actor || !restaurantId) return [];
      return actor.listSchedules(restaurantId);
    },
    enabled: !!actor && !isFetching && restaurantId !== null,
  });
}

function useGetLayout(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<KitchenLayout | null>({
    queryKey: ["layout", id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getLayout(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function shiftLabel(value: string): string {
  return SHIFT_OPTIONS.find((s) => s.value === value)?.label ?? value;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function ScheduleCard({
  schedule,
  selected,
  onSelect,
}: {
  schedule: Schedule;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      data-ocid="portal.schedule_card"
      onClick={onSelect}
      className={`w-full text-left rounded-xl border p-4 transition-smooth focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        selected
          ? "border-primary bg-primary/10"
          : "border-border bg-card hover:border-primary/40 hover:bg-card/80"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="font-semibold text-sm text-foreground leading-snug">
          {shiftLabel(schedule.shiftLabel)}
        </span>
        <Badge
          variant="outline"
          className="shrink-0 text-[10px] border-primary/50 text-primary"
        >
          {schedule.status}
        </Badge>
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <CalendarDays className="w-3 h-3" />
        {formatDate(schedule.shiftDate)}
      </div>
    </button>
  );
}

function ScheduleDetailViewSimple({
  schedule,
  restaurantName,
}: {
  schedule: Schedule;
  restaurantName: string;
}) {
  const { data: layout, isLoading } = useGetLayout(schedule.kitchenLayoutId);

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  if (!layout) {
    return (
      <div
        data-ocid="portal.layout.error_state"
        className="flex items-center justify-center h-48 border border-dashed border-border rounded-xl bg-muted/20"
      >
        <p className="text-sm text-muted-foreground">
          Kitchen layout unavailable
        </p>
      </div>
    );
  }

  return (
    <div data-ocid="portal.schedule_detail" className="space-y-4">
      {/* Shift info banner */}
      <div className="rounded-xl border border-border bg-card p-4 flex flex-wrap gap-4">
        <div className="flex items-center gap-2 text-sm">
          <CalendarDays className="w-4 h-4 text-primary shrink-0" />
          <span className="text-foreground font-medium">
            {formatDate(schedule.shiftDate)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <ChefHat className="w-4 h-4 text-primary shrink-0" />
          <span className="text-foreground font-medium">
            {shiftLabel(schedule.shiftLabel)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-primary shrink-0" />
          <span className="text-foreground font-medium">{restaurantName}</span>
        </div>
      </div>

      {/* Kitchen Canvas */}
      <PortalCanvas layout={layout} assignments={schedule.assignments} />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PortalPage() {
  const currentRestaurant = useAppStore((s) => s.currentRestaurant);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    null,
  );
  const { principalId } = useAuth();

  // Resolve restaurant
  const { data: restaurantList, isLoading: restaurantsLoading } =
    useListMyRestaurants();
  const restaurant =
    currentRestaurant ??
    (restaurantList && restaurantList.length > 0 ? restaurantList[0] : null);

  const restaurantId: RestaurantId | null = restaurant
    ? BigInt(String(restaurant.id))
    : null;

  // Load schedules for this restaurant using the caller's principal on the backend
  const { data: schedules, isLoading: schedulesLoading } =
    useGetMySchedules(restaurantId);

  const isLoading = restaurantsLoading || schedulesLoading;

  // Derive a display name from the principal ID
  const displayName = principalId
    ? `${principalId.slice(0, 8)}...${principalId.slice(-4)}`
    : "Employee";

  // Auto-select first schedule on load
  const effectiveSelection =
    selectedScheduleId ??
    (schedules && schedules.length > 0 ? String(schedules[0].id) : null);

  const selectedSchedule = schedules?.find(
    (s) => String(s.id) === effectiveSelection,
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        data-ocid="portal.header"
        className="sticky top-0 z-30 bg-card border-b border-border shadow-subtle px-4 py-3"
      >
        {isLoading ? (
          <div className="flex items-center gap-3">
            <Skeleton className="w-12 h-12 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-semibold text-xl text-foreground">
                My Schedule
              </h1>
              {principalId && (
                <p className="text-sm text-muted-foreground truncate">
                  {displayName}
                </p>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Body */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {isLoading ? (
          <div data-ocid="portal.loading_state" className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl mt-4" />
          </div>
        ) : !schedules || schedules.length === 0 ? (
          /* Empty state */
          <div
            data-ocid="portal.empty_state"
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-muted/40 flex items-center justify-center mb-4">
              <CalendarDays className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-1">
              No upcoming shifts
            </h2>
            <p className="text-sm text-muted-foreground max-w-xs">
              No upcoming shifts assigned yet. Check back later or contact your
              manager.
            </p>
          </div>
        ) : (
          <>
            {/* Schedule selector */}
            <section data-ocid="portal.schedules_list">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 px-0.5">
                Upcoming Shifts
              </h2>
              <div className="space-y-2">
                {schedules.map((schedule, idx) => (
                  <ScheduleCard
                    key={String(schedule.id)}
                    schedule={schedule}
                    selected={String(schedule.id) === effectiveSelection}
                    onSelect={() => setSelectedScheduleId(String(schedule.id))}
                    data-ocid={`portal.schedule_card.${idx + 1}`}
                  />
                ))}
              </div>
            </section>

            {/* Selected schedule detail */}
            {selectedSchedule && restaurant && (
              <section data-ocid="portal.detail_section">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 px-0.5">
                  Kitchen Map
                </h2>
                <ScheduleDetailViewSimple
                  schedule={selectedSchedule}
                  restaurantName={restaurant.name}
                />
              </section>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-4 py-3 mt-8">
        <p className="text-xs text-muted-foreground text-center">
          &copy; {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
