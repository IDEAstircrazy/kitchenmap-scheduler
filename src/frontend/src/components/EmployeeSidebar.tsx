import type { Employee } from "@/backend";
import { Availability } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Search, Users } from "lucide-react";
import { useState } from "react";
import { EmployeeAvatarCard } from "./EmployeeAvatarCard";

const FILTER_OPTIONS: Array<{ label: string; value: string }> = [
  { label: "All", value: "all" },
  { label: "Available", value: Availability.Available },
  { label: "Pending", value: Availability.Pending },
  { label: "Unavailable", value: Availability.Unavailable },
];

interface EmployeeSidebarProps {
  employees: Employee[];
  assignedIds: Set<string>;
  isLoading: boolean;
}

export function EmployeeSidebar({
  employees,
  assignedIds,
  isLoading,
}: EmployeeSidebarProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const filtered = employees.filter((emp) => {
    const matchesSearch =
      !search ||
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.role.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || emp.availability === filter;
    return matchesSearch && matchesFilter;
  });

  const assignedCount = assignedIds.size;

  return (
    <aside
      data-ocid="schedule.employee_sidebar"
      className="w-72 shrink-0 flex flex-col border-l border-border bg-card"
    >
      {/* Sidebar header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">Staff</h2>
          </div>
          {assignedCount > 0 && (
            <Badge
              variant="secondary"
              className="text-xs bg-primary/20 text-primary border-0"
              data-ocid="schedule.assigned_count_badge"
            >
              {assignedCount} assigned
            </Badge>
          )}
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search staff…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-background"
            data-ocid="schedule.employee_search.input"
          />
        </div>

        {/* Availability filter */}
        <div className="flex gap-1 flex-wrap">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              data-ocid={`schedule.filter.${opt.value}.tab`}
              onClick={() => setFilter(opt.value)}
              className={cn(
                "px-2 py-0.5 text-[11px] font-medium rounded-full border transition-smooth",
                filter === opt.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Employee grid */}
      <ScrollArea className="flex-1">
        <div className="p-3">
          {isLoading ? (
            <div
              className="grid grid-cols-3 gap-1"
              data-ocid="schedule.employees.loading_state"
            >
              {Array.from({ length: 9 }, (_, i) => `skel-${i}`).map((key) => (
                <div
                  key={key}
                  className="flex flex-col items-center gap-1.5 p-2"
                >
                  <Skeleton className="w-14 h-14 rounded-full" />
                  <Skeleton className="w-12 h-2.5 rounded" />
                  <Skeleton className="w-10 h-2 rounded" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="text-center py-10"
              data-ocid="schedule.employees.empty_state"
            >
              <Users className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">No staff found</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-0.5">
              {filtered.map((emp, i) => (
                <EmployeeAvatarCard
                  key={emp.id.toString()}
                  employee={emp}
                  isAssigned={assignedIds.has(emp.id.toString())}
                  dataOcid={`schedule.employee.item.${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Legend */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-3 justify-center">
          {[
            { dot: "bg-success", label: "Available" },
            { dot: "bg-warning", label: "Pending" },
            { dot: "bg-destructive", label: "Unavailable" },
          ].map(({ dot, label }) => (
            <div key={label} className="flex items-center gap-1">
              <span className={cn("w-2 h-2 rounded-full", dot)} />
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
