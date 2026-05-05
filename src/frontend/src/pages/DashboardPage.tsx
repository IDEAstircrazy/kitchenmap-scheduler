import type {
  KitchenLayout,
  Restaurant,
  RestaurantId,
  Schedule,
  ScheduleStatus,
} from "@/backend";
import { ScheduleStatus as ScheduleStatusEnum } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  ChefHat,
  LayoutDashboard,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import {
  useCreateRestaurant,
  useCreateSchedule,
  useListMyRestaurants,
  useListSchedules,
} from "../hooks/useQueries";
import { SHIFT_OPTIONS } from "../types";

// ── helpers ──────────────────────────────────────────────────────────────────

function statusBadge(status: ScheduleStatus) {
  return status === ScheduleStatusEnum.Published ? (
    <Badge className="bg-success/15 text-success border-success/20 text-xs">
      Published
    </Badge>
  ) : (
    <Badge variant="secondary" className="text-xs">
      Draft
    </Badge>
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// ── sub-components ───────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  colorClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  colorClass: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
      <div className={`${colorClass} opacity-80`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xl font-bold text-foreground font-display">
          {value}
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-lg" />
        <div className="space-y-1 flex-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <div className="flex gap-3">
        <Skeleton className="h-6 w-24 rounded" />
        <Skeleton className="h-6 w-24 rounded" />
        <Skeleton className="h-6 w-24 rounded" />
      </div>
    </div>
  );
}

function ScheduleRow({
  schedule,
  index,
  onEdit,
}: {
  schedule: Schedule;
  index: number;
  onEdit: (id: string) => void;
}) {
  return (
    <div
      data-ocid={`dashboard.schedule.item.${index + 1}`}
      className="flex items-center justify-between px-5 py-3 border-b border-border last:border-0 hover:bg-muted/30 transition-smooth"
    >
      <div className="flex items-center gap-3 min-w-0">
        <CalendarDays className="w-4 h-4 text-muted-foreground shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {schedule.shiftLabel}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatDate(schedule.shiftDate)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {statusBadge(schedule.status)}
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-xs"
          onClick={() => onEdit(schedule.id.toString())}
          data-ocid={`dashboard.schedule.edit_button.${index + 1}`}
        >
          Edit
        </Button>
      </div>
    </div>
  );
}

// ── Create Restaurant Modal ──────────────────────────────────────────────────

function CreateRestaurantModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const createRestaurant = useCreateRestaurant();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await createRestaurant.mutateAsync({
        name: name.trim(),
        address: address.trim(),
      });
      toast.success("Restaurant created!");
      setName("");
      setAddress("");
      onClose();
    } catch {
      toast.error("Failed to create restaurant");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-md"
        data-ocid="create_restaurant.dialog"
      >
        <DialogHeader>
          <DialogTitle>Add New Location</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="rest-name">Restaurant Name</Label>
            <Input
              id="rest-name"
              placeholder="e.g. The Urban Grill"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-ocid="create_restaurant.name_input"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rest-address">Address</Label>
            <Input
              id="rest-address"
              placeholder="123 Main St, City, State"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              data-ocid="create_restaurant.address_input"
            />
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              data-ocid="create_restaurant.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createRestaurant.isPending || !name.trim()}
              data-ocid="create_restaurant.submit_button"
            >
              {createRestaurant.isPending ? "Creating…" : "Create Restaurant"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Create Schedule Modal ─────────────────────────────────────────────────────

function CreateScheduleModal({
  open,
  onClose,
  restaurantId,
  layouts,
}: {
  open: boolean;
  onClose: () => void;
  restaurantId: RestaurantId | null;
  layouts: KitchenLayout[];
}) {
  const [shift, setShift] = useState(SHIFT_OPTIONS[0].value);
  const [date, setDate] = useState("");
  const [layoutId, setLayoutId] = useState<string>("");
  const createSchedule = useCreateSchedule();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurantId || !date || !layoutId) return;
    try {
      const schedule = await createSchedule.mutateAsync({
        restaurantId,
        shiftLabel:
          SHIFT_OPTIONS.find((s) => s.value === shift)?.label ?? shift,
        shiftDate: date,
        kitchenLayoutId: BigInt(layoutId),
      });
      toast.success("Schedule created!");
      onClose();
      navigate({ to: `/schedule/${schedule.id.toString()}` });
    } catch {
      toast.error("Failed to create schedule");
    }
  };

  const isReady =
    !!date && !!restaurantId && (layouts.length === 0 || !!layoutId);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="create_schedule.dialog">
        <DialogHeader>
          <DialogTitle>New Schedule</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="sched-shift">Shift</Label>
            <Select value={shift} onValueChange={setShift}>
              <SelectTrigger
                id="sched-shift"
                data-ocid="create_schedule.shift_select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SHIFT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sched-date">Date</Label>
            <Input
              id="sched-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              data-ocid="create_schedule.date_input"
              required
            />
          </div>
          {layouts.length > 0 && (
            <div className="space-y-1.5">
              <Label htmlFor="sched-layout">Kitchen Layout</Label>
              <Select value={layoutId} onValueChange={setLayoutId}>
                <SelectTrigger
                  id="sched-layout"
                  data-ocid="create_schedule.layout_select"
                >
                  <SelectValue placeholder="Select a layout" />
                </SelectTrigger>
                <SelectContent>
                  {layouts.map((l) => (
                    <SelectItem key={l.id.toString()} value={l.id.toString()}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {layouts.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No kitchen layouts yet — a default layout will be used.
            </p>
          )}
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              data-ocid="create_schedule.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createSchedule.isPending || !isReady}
              data-ocid="create_schedule.submit_button"
            >
              {createSchedule.isPending ? "Creating…" : "Create Schedule"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Restaurant Card ───────────────────────────────────────────────────────────

function RestaurantCard({
  restaurant,
  index,
  isSelected,
  onSelect,
  onNewSchedule,
}: {
  restaurant: Restaurant;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onNewSchedule: () => void;
}) {
  const navigate = useNavigate();
  const { data: schedules = [], isLoading: schedulesLoading } =
    useListSchedules(restaurant.id);

  const publishedCount = schedules.filter(
    (s) => s.status === ScheduleStatusEnum.Published,
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
      className={`bg-card border rounded-xl overflow-hidden transition-smooth ${
        isSelected
          ? "border-primary/60 ring-1 ring-primary/30"
          : "border-border"
      }`}
    >
      {/* Card header — clickable select */}
      <button
        type="button"
        onClick={onSelect}
        data-ocid={`dashboard.restaurant.item.${index + 1}`}
        className="w-full p-5 text-left hover:bg-muted/20 transition-smooth group"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-foreground text-sm truncate">
                {restaurant.name}
              </h3>
              {restaurant.address && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {restaurant.address}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-4 text-xs text-muted-foreground ml-3 shrink-0">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {restaurant.employeeCount.toString()}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="w-3 h-3" />
              {restaurant.scheduleCount.toString()}
            </span>
          </div>
        </div>

        {publishedCount > 0 && (
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-success" />
            <span className="text-xs text-success">
              {publishedCount} published this week
            </span>
          </div>
        )}
      </button>

      {/* Quick actions */}
      <div className="px-5 py-3 border-t border-border bg-muted/10 flex items-center gap-2 flex-wrap">
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-xs gap-1.5 text-muted-foreground hover:text-primary"
          onClick={() =>
            navigate({ to: `/schedule/${restaurant.id.toString()}` })
          }
          data-ocid={`dashboard.view_schedules.button.${index + 1}`}
        >
          <CalendarDays className="w-3 h-3" />
          View Schedules
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-xs gap-1.5 text-muted-foreground hover:text-primary"
          onClick={() =>
            navigate({ to: `/employees/${restaurant.id.toString()}` })
          }
          data-ocid={`dashboard.employees.button.${index + 1}`}
        >
          <Users className="w-3 h-3" />
          Employees
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-xs gap-1.5 text-muted-foreground hover:text-primary"
          onClick={() =>
            navigate({ to: `/kitchen/${restaurant.id.toString()}` })
          }
          data-ocid={`dashboard.kitchen.button.${index + 1}`}
        >
          <ChefHat className="w-3 h-3" />
          Build Kitchen
        </Button>
        <Button
          size="sm"
          className="h-7 px-2 text-xs gap-1.5 ml-auto bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
          variant="ghost"
          onClick={onNewSchedule}
          data-ocid={`dashboard.new_schedule.button.${index + 1}`}
        >
          <Plus className="w-3 h-3" />
          New Schedule
        </Button>
      </div>

      {/* Schedules sub-list */}
      {isSelected && (
        <div className="border-t border-border">
          {schedulesLoading ? (
            <div className="px-5 py-3 space-y-2">
              {[1, 2].map((n) => (
                <div key={n} className="flex items-center gap-3">
                  <Skeleton className="h-3 w-3 rounded" />
                  <Skeleton className="h-3 flex-1" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              ))}
            </div>
          ) : schedules.length === 0 ? (
            <div
              data-ocid={`dashboard.schedules.empty_state.${index + 1}`}
              className="px-5 py-4 text-xs text-muted-foreground text-center"
            >
              No schedules yet — create your first one above.
            </div>
          ) : (
            schedules
              .slice(0, 5)
              .map((s, si) => (
                <ScheduleRow
                  key={s.id.toString()}
                  schedule={s}
                  index={si}
                  onEdit={(id) => navigate({ to: `/schedule/${id}` })}
                />
              ))
          )}
        </div>
      )}
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: restaurants = [], isLoading, isError } = useListMyRestaurants();

  const [showCreateRestaurant, setShowCreateRestaurant] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState<Restaurant | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Redirect employees to portal
  // (role check done in AuthGuard/portal for now)

  // Aggregate stats
  const totalEmployees = restaurants.reduce(
    (acc, r) => acc + Number(r.employeeCount),
    0,
  );
  const totalSchedules = restaurants.reduce(
    (acc, r) => acc + Number(r.scheduleCount),
    0,
  );

  // Published this week: We'll show totalSchedules as a proxy (full count per restaurant unavailable without extra calls)
  const stats = [
    {
      icon: <MapPin className="w-5 h-5" />,
      label: "Locations",
      value: restaurants.length,
      colorClass: "text-secondary",
    },
    {
      icon: <Users className="w-5 h-5" />,
      label: "Employees",
      value: totalEmployees,
      colorClass: "text-primary",
    },
    {
      icon: <CalendarDays className="w-5 h-5" />,
      label: "Schedules",
      value: totalSchedules,
      colorClass: "text-warning",
    },
    {
      icon: <ChefHat className="w-5 h-5" />,
      label: "Kitchens Built",
      value: restaurants.length,
      colorClass: "text-success",
    },
  ];

  return (
    <Layout>
      <div className="flex-1 px-4 md:px-6 py-6 max-w-6xl mx-auto w-full">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              My Restaurants
            </h1>
          </div>
          <Button
            onClick={() => setShowCreateRestaurant(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            data-ocid="dashboard.add_restaurant.open_modal_button"
          >
            <Plus className="w-4 h-4" />
            New Restaurant
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {isLoading
            ? [1, 2, 3, 4].map((n) => (
                <Skeleton
                  key={n}
                  className="h-[72px] rounded-xl"
                  data-ocid="dashboard.stats.loading_state"
                />
              ))
            : stats.map((s) => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Restaurants */}
        <div className="mb-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Locations
          </h2>

          {isLoading && (
            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              data-ocid="dashboard.restaurants.loading_state"
            >
              {[1, 2].map((n) => (
                <SkeletonCard key={n} />
              ))}
            </div>
          )}

          {isError && (
            <div
              data-ocid="dashboard.restaurants.error_state"
              className="bg-destructive/10 border border-destructive/20 rounded-xl px-5 py-6 text-center"
            >
              <p className="text-sm text-destructive font-medium">
                Failed to load restaurants.
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Please refresh the page and try again.
              </p>
            </div>
          )}

          {!isLoading && !isError && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence>
                {restaurants.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    data-ocid="dashboard.restaurants.empty_state"
                    className="col-span-full bg-card border border-dashed border-border rounded-xl px-6 py-12 text-center"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <MapPin className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">
                      No restaurants yet
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Add your first location to start building kitchen
                      schedules.
                    </p>
                    <Button
                      onClick={() => setShowCreateRestaurant(true)}
                      className="gap-2"
                      data-ocid="dashboard.empty_state.add_restaurant.button"
                    >
                      <Plus className="w-4 h-4" />
                      Add Location
                    </Button>
                  </motion.div>
                ) : (
                  restaurants.map((r, i) => (
                    <RestaurantCard
                      key={r.id.toString()}
                      restaurant={r}
                      index={i}
                      isSelected={selectedId === r.id.toString()}
                      onSelect={() =>
                        setSelectedId((prev) =>
                          prev === r.id.toString() ? null : r.id.toString(),
                        )
                      }
                      onNewSchedule={() => setScheduleTarget(r)}
                    />
                  ))
                )}
              </AnimatePresence>

              {/* Add location card */}
              {restaurants.length > 0 && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  type="button"
                  onClick={() => setShowCreateRestaurant(true)}
                  data-ocid="dashboard.add_restaurant.button"
                  className="bg-card/50 border border-dashed border-border rounded-xl p-5 text-left transition-smooth hover:border-primary/50 hover:bg-card group flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Plus className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-smooth" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-muted-foreground text-sm">
                      Add Location
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Set up a new restaurant
                    </p>
                  </div>
                </motion.button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateRestaurantModal
        open={showCreateRestaurant}
        onClose={() => setShowCreateRestaurant(false)}
      />
      <CreateScheduleModal
        open={!!scheduleTarget}
        onClose={() => setScheduleTarget(null)}
        restaurantId={scheduleTarget?.id ?? null}
        layouts={[]}
      />
    </Layout>
  );
}
