import type { Employee, RestaurantId } from "@/backend";
import { Availability } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "@tanstack/react-router";
import { Plus, Search, Users } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import EmployeeCard from "../components/EmployeeCard";
import EmployeeForm from "../components/EmployeeForm";
import { Layout } from "../components/Layout";
import {
  useDeleteEmployee,
  useListEmployees,
} from "../hooks/useEmployeeQueries";
import { useAppStore } from "../store";
import { AVAILABILITY_CONFIG } from "../types";

const ROLE_FILTERS = [
  "All Roles",
  "Grill",
  "Prep",
  "Expo",
  "Dishwasher",
  "Line Cook",
  "Sous Chef",
  "Other",
];
const AVAILABILITY_FILTERS: Array<Availability | "All"> = [
  "All",
  Availability.Available,
  Availability.Pending,
  Availability.Unavailable,
];

function StatCard({
  label,
  value,
  accent,
}: { label: string; value: number; accent?: string }) {
  return (
    <div className="bg-card rounded-xl border border-border px-5 py-4 flex flex-col gap-1">
      <span
        className={`text-2xl font-display font-bold ${accent ?? "text-foreground"}`}
      >
        {value}
      </span>
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const).map(
        (key) => (
          <div
            key={key}
            className="bg-card rounded-2xl border border-border p-5 flex flex-col gap-4"
          >
            <Skeleton className="w-16 h-16 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
            </div>
            <Skeleton className="h-3 w-1/3" />
          </div>
        ),
      )}
    </div>
  );
}

export default function EmployeesPage() {
  const params = useParams({ strict: false }) as { restaurantId?: string };
  let routeRestaurantId: bigint | null = null;
  if (params.restaurantId) {
    try {
      routeRestaurantId = BigInt(params.restaurantId);
    } catch {
      routeRestaurantId = null;
    }
  }
  const storeRestaurant = useAppStore((s) => s.currentRestaurant);
  const restaurantId: RestaurantId | null =
    routeRestaurantId ?? (storeRestaurant ? BigInt(storeRestaurant.id) : null);

  const { data: employees = [], isLoading } = useListEmployees(restaurantId);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [availFilter, setAvailFilter] = useState<Availability | "All">("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deleteConfirmEmployee, setDeleteConfirmEmployee] =
    useState<Employee | null>(null);
  const deleteEmployee = useDeleteEmployee();

  const filtered = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(search.toLowerCase()) ||
        emp.role.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === "All Roles" || emp.role === roleFilter;
      const matchesAvail =
        availFilter === "All" || emp.availability === availFilter;
      return matchesSearch && matchesRole && matchesAvail;
    });
  }, [employees, search, roleFilter, availFilter]);

  const stats = useMemo(() => {
    const total = employees.length;
    const available = employees.filter(
      (e) => e.availability === Availability.Available,
    ).length;
    const pending = employees.filter(
      (e) => e.availability === Availability.Pending,
    ).length;
    return { total, available, pending };
  }, [employees]);

  function openAdd() {
    setEditingEmployee(null);
    setFormOpen(true);
  }

  function openEdit(emp: Employee) {
    setEditingEmployee(emp);
    setFormOpen(true);
  }

  function handleClose() {
    setFormOpen(false);
    setEditingEmployee(null);
  }

  function handleDeleteRequest(emp: Employee) {
    setDeleteConfirmEmployee(emp);
  }

  function handleDeleteConfirm() {
    if (!deleteConfirmEmployee) return;
    deleteEmployee.mutate(deleteConfirmEmployee.id, {
      onSuccess: () => setDeleteConfirmEmployee(null),
      onError: () => setDeleteConfirmEmployee(null),
    });
  }

  function handleDeleteCancel() {
    setDeleteConfirmEmployee(null);
  }

  return (
    <Layout>
      <div
        className="flex flex-col gap-6 p-6 max-w-screen-xl mx-auto w-full"
        data-ocid="employees.page"
      >
        {/* Page header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Team
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manage your kitchen crew
            </p>
          </div>
          <Button
            type="button"
            onClick={openAdd}
            className="gap-2"
            data-ocid="employees.add_button"
          >
            <Plus className="w-4 h-4" />
            Add Employee
          </Button>
        </div>

        {/* Stats row */}
        <div
          className="grid grid-cols-3 gap-3"
          data-ocid="employees.stats_panel"
        >
          <StatCard label="Total Staff" value={stats.total} />
          <StatCard
            label="Available"
            value={stats.available}
            accent="text-success"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            accent="text-warning"
          />
        </div>

        {/* Search + filters */}
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or role..."
              className="pl-9 bg-card"
              data-ocid="employees.search_input"
            />
          </div>

          {/* Availability filter chips */}
          <div
            className="flex flex-wrap gap-2"
            data-ocid="employees.availability_filter"
          >
            {AVAILABILITY_FILTERS.map((av) => {
              const isActive = availFilter === av;
              const config = av !== "All" ? AVAILABILITY_CONFIG[av] : null;
              return (
                <button
                  key={av}
                  type="button"
                  onClick={() => setAvailFilter(av)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-smooth ${
                    isActive
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/40"
                  }`}
                  data-ocid={`employees.avail_filter.${av.toLowerCase()}`}
                >
                  {config && (
                    <span
                      className={`w-2 h-2 rounded-full ${config.dotClass}`}
                    />
                  )}
                  {av === "All" ? "All Status" : config?.label}
                </button>
              );
            })}
          </div>

          {/* Role filter chips */}
          <div
            className="flex flex-wrap gap-2"
            data-ocid="employees.role_filter"
          >
            {ROLE_FILTERS.map((role) => {
              const isActive = roleFilter === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-smooth ${
                    isActive
                      ? "bg-secondary text-secondary-foreground border-secondary"
                      : "bg-card text-muted-foreground border-border hover:border-secondary/40"
                  }`}
                  data-ocid={`employees.role_filter.${role.toLowerCase().replace(/\s+/g, "_")}`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <LoadingSkeleton />
        ) : employees.length === 0 ? (
          /* Empty state */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 gap-5"
            data-ocid="employees.empty_state"
          >
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Users className="w-10 h-10 text-primary" />
            </div>
            <div className="text-center">
              <h2 className="font-display font-semibold text-foreground text-lg">
                No employees yet
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Add your kitchen crew to start building schedules.
              </p>
            </div>
            <Button
              type="button"
              onClick={openAdd}
              className="gap-2"
              data-ocid="employees.empty_add_button"
            >
              <Plus className="w-4 h-4" />
              Add First Employee
            </Button>
          </motion.div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 gap-3"
            data-ocid="employees.no_results_state"
          >
            <Badge variant="secondary" className="text-sm px-4 py-1">
              No matches
            </Badge>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
            data-ocid="employees.list"
          >
            {filtered.map((emp, i) => (
              <motion.div
                key={emp.id.toString()}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <EmployeeCard
                  employee={emp}
                  index={i + 1}
                  onEdit={openEdit}
                  onDelete={handleDeleteRequest}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Slide-over form */}
      {restaurantId && (
        <EmployeeForm
          open={formOpen}
          onClose={handleClose}
          restaurantId={restaurantId}
          employee={editingEmployee}
          onDeleted={handleClose}
        />
      )}

      {/* Delete confirmation dialog */}
      {deleteConfirmEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          data-ocid="employees.delete_confirm.dialog"
        >
          <div className="bg-card border border-border rounded-2xl shadow-elevated p-6 max-w-sm w-full mx-4">
            <h2 className="font-display font-semibold text-foreground text-lg mb-2">
              Remove Employee
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to remove{" "}
              <span className="font-medium text-foreground">
                {deleteConfirmEmployee.name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleDeleteCancel}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:text-foreground transition-smooth"
                data-ocid="employees.delete_confirm.cancel_button"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleteEmployee.isPending}
                className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-smooth disabled:opacity-50"
                data-ocid="employees.delete_confirm.confirm_button"
              >
                {deleteEmployee.isPending ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
