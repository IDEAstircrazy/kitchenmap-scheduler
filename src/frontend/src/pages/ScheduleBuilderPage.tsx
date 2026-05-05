import type { Employee } from "@/backend";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { EmployeeDragOverlay } from "../components/EmployeeAvatarCard";
import { EmployeeSidebar } from "../components/EmployeeSidebar";
import { Layout } from "../components/Layout";
import { ScheduleCanvas } from "../components/ScheduleCanvas";
import {
  useGetLayout,
  useGetSchedule,
  useListEmployees,
  usePublishSchedule,
  useUpdateAssignments,
} from "../hooks/useQueries";
import { useScheduleBuilder } from "../hooks/useScheduleBuilder";
import { SHIFT_OPTIONS } from "../types";

function TopBar({
  scheduleName,
  shiftLabel,
  shiftDate,
  isDirty,
  isSaving,
  isPublishing,
  isPublished,
  onSave,
  onPublish,
  onClear,
}: {
  scheduleName: string;
  shiftLabel: string;
  shiftDate: string;
  isDirty: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  isPublished: boolean;
  onSave: () => void;
  onPublish: () => void;
  onClear: () => void;
}) {
  const shiftDisplay =
    SHIFT_OPTIONS.find((s) => s.value === shiftLabel)?.label ?? shiftLabel;

  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
      {/* Schedule info */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-foreground truncate">
            {scheduleName || "Schedule Builder"}
          </h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-muted-foreground">
              {shiftDisplay}
            </span>
            {shiftDate && (
              <>
                <span className="text-muted-foreground/40 text-xs">·</span>
                <span className="text-xs text-muted-foreground">
                  {shiftDate}
                </span>
              </>
            )}
            {isDirty && (
              <span className="text-[10px] text-warning font-medium">
                · unsaved changes
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-destructive hover:text-destructive h-8 text-xs gap-1.5"
          data-ocid="schedule.clear_all.button"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear All
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onSave}
          disabled={isSaving || !isDirty}
          className="h-8 text-xs gap-1.5"
          data-ocid="schedule.save.button"
        >
          {isSaving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          Save
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={onPublish}
          disabled={isPublishing || isPublished}
          className="h-8 text-xs gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
          data-ocid="schedule.publish.button"
        >
          {isPublishing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isPublished ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          {isPublished ? "Published" : "Publish"}
        </Button>
      </div>
    </div>
  );
}

export default function ScheduleBuilderPage() {
  const { scheduleId: scheduleIdStr } = useParams({ strict: false }) as {
    scheduleId?: string;
  };
  const scheduleId = scheduleIdStr ? BigInt(scheduleIdStr) : null;

  // Data queries
  const scheduleQuery = useGetSchedule(scheduleId);
  const schedule = scheduleQuery.data ?? null;

  const layoutQuery = useGetLayout(schedule ? schedule.kitchenLayoutId : null);
  const layout = layoutQuery.data ?? null;

  const employeesQuery = useListEmployees(
    schedule ? schedule.restaurantId : null,
  );
  const employees = useMemo(
    () => employeesQuery.data?.filter((e) => e.active) ?? [],
    [employeesQuery.data],
  );

  // Mutations
  const updateAssignments = useUpdateAssignments();
  const publishSchedule = usePublishSchedule();

  // Schedule builder state
  const handleSave = useCallback(
    async (
      assignments: Array<{ stationId: string; employeeIds: bigint[] }>,
    ) => {
      if (!scheduleId) return false;
      return updateAssignments.mutateAsync({ scheduleId, assignments });
    },
    [scheduleId, updateAssignments],
  );

  const {
    assignEmployee,
    removeFromStation,
    clearAll,
    getStationEmployees,
    getAssignedEmployeeIds,
    saveNow,
    isDirty,
    isSaving,
  } = useScheduleBuilder({
    initialAssignments: schedule?.assignments ?? [],
    employees,
    onSave: handleSave,
  });

  // Drag state
  const [draggingEmployee, setDraggingEmployee] = useState<Employee | null>(
    null,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current as
      | { employee: Employee }
      | undefined;
    if (data?.employee) setDraggingEmployee(data.employee);
  }

  function handleDragEnd(event: DragEndEvent) {
    setDraggingEmployee(null);
    const { active, over } = event;
    if (!over) return;

    const employeeId = (active.data.current as { employeeId: string })
      ?.employeeId;
    const stationId = (over.data.current as { stationId: string })?.stationId;
    if (employeeId && stationId) {
      assignEmployee(employeeId, stationId);
    }
  }

  // Publish handler
  const [isPublishing, setIsPublishing] = useState(false);
  async function handlePublish() {
    if (!scheduleId) return;
    setIsPublishing(true);
    try {
      // Save first
      await saveNow();
      const ok = await publishSchedule.mutateAsync(scheduleId);
      if (ok) {
        toast.success(
          "Schedule published! Staff can now view their assignments.",
          {
            duration: 5000,
            icon: <CheckCircle2 className="w-4 h-4 text-primary" />,
          },
        );
      }
    } catch {
      toast.error("Failed to publish schedule");
    } finally {
      setIsPublishing(false);
    }
  }

  // Save now handler
  async function handleSaveNow() {
    const ok = await saveNow();
    if (ok) {
      toast.success("Schedule saved", { duration: 3000 });
    } else {
      toast.error("Failed to save schedule");
    }
  }

  const isLoading = scheduleQuery.isLoading || layoutQuery.isLoading;
  const isError =
    scheduleQuery.isError ||
    (!schedule && !scheduleQuery.isLoading && scheduleId);

  if (isError) {
    return (
      <Layout>
        <div
          className="flex-1 flex items-center justify-center"
          data-ocid="schedule.error_state"
        >
          <div className="text-center">
            <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
            <h2 className="text-sm font-semibold text-foreground mb-1">
              Schedule not found
            </h2>
            <p className="text-xs text-muted-foreground">
              This schedule may have been deleted or you don't have access.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div
        className="flex-1 flex flex-col min-h-0 overflow-hidden"
        data-ocid="schedule.builder.page"
      >
        {/* Top bar */}
        {isLoading ? (
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
            <Skeleton className="h-4 w-40" />
            <div className="ml-auto flex gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        ) : (
          <TopBar
            scheduleName={schedule?.shiftLabel ?? "Schedule"}
            shiftLabel={schedule?.shiftLabel ?? ""}
            shiftDate={schedule?.shiftDate ?? ""}
            isDirty={isDirty}
            isSaving={isSaving}
            isPublishing={isPublishing}
            isPublished={schedule?.status === "Published"}
            onSave={handleSaveNow}
            onPublish={handlePublish}
            onClear={clearAll}
          />
        )}

        {/* Main split-screen area */}
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {/* Mobile: stacked layout */}
          <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
            {/* Canvas area */}
            <div
              className="flex-1 flex flex-col min-h-0 overflow-hidden bg-background"
              data-ocid="schedule.canvas_area"
            >
              <ScheduleCanvas
                layout={layout}
                getStationEmployees={getStationEmployees}
                onRemoveEmployee={removeFromStation}
              />
            </div>

            {/* Right sidebar */}
            <EmployeeSidebar
              employees={employees}
              assignedIds={getAssignedEmployeeIds()}
              isLoading={employeesQuery.isLoading}
            />
          </div>

          {/* Drag overlay */}
          <DragOverlay dropAnimation={null} style={{ zIndex: 9999 }}>
            {draggingEmployee ? (
              <EmployeeDragOverlay employee={draggingEmployee} />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </Layout>
  );
}
