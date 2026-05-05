import type { Assignment, Employee } from "@/backend";
/**
 * Local state management for the Schedule Builder.
 * Handles drag-and-drop assignments, auto-save, and optimistic updates.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export interface LocalAssignment {
  employeeId: string;
  stationId: string;
}

interface UseScheduleBuilderProps {
  initialAssignments: Assignment[];
  employees: Employee[];
  onSave: (assignments: Assignment[]) => Promise<boolean>;
}

function toLocal(assignments: Assignment[]): LocalAssignment[] {
  return assignments.flatMap((a) =>
    a.employeeIds.map((eid) => ({
      employeeId: eid.toString(),
      stationId: a.stationId,
    })),
  );
}

function toBackend(locals: LocalAssignment[]): Assignment[] {
  const map = new Map<string, string[]>();
  for (const la of locals) {
    const existing = map.get(la.stationId) ?? [];
    existing.push(la.employeeId);
    map.set(la.stationId, existing);
  }
  return Array.from(map.entries()).map(([stationId, ids]) => ({
    stationId,
    employeeIds: ids.map(BigInt),
  }));
}

export function useScheduleBuilder({
  initialAssignments,
  employees,
  onSave,
}: UseScheduleBuilderProps) {
  const [assignments, setAssignments] = useState<LocalAssignment[]>(() =>
    toLocal(initialAssignments),
  );
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync when initial data changes (first load)
  useEffect(() => {
    setAssignments(toLocal(initialAssignments));
    setIsDirty(false);
  }, [initialAssignments]);

  const assignEmployee = useCallback(
    (employeeId: string, stationId: string) => {
      setAssignments((prev) => {
        // Remove from other stations first (one employee, one station)
        const withoutEmployee = prev.filter((a) => a.employeeId !== employeeId);
        return [...withoutEmployee, { employeeId, stationId }];
      });
      setIsDirty(true);
    },
    [],
  );

  const removeFromStation = useCallback(
    (employeeId: string, stationId: string) => {
      setAssignments((prev) =>
        prev.filter(
          (a) => !(a.employeeId === employeeId && a.stationId === stationId),
        ),
      );
      setIsDirty(true);
    },
    [],
  );

  const clearAll = useCallback(() => {
    setAssignments([]);
    setIsDirty(true);
  }, []);

  const getStationEmployees = useCallback(
    (stationId: string): Employee[] => {
      const ids = assignments
        .filter((a) => a.stationId === stationId)
        .map((a) => a.employeeId);
      return employees.filter((e) => ids.includes(e.id.toString()));
    },
    [assignments, employees],
  );

  const getAssignedEmployeeIds = useCallback(
    (): Set<string> => new Set(assignments.map((a) => a.employeeId)),
    [assignments],
  );

  const saveNow = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);
    try {
      const result = await onSave(toBackend(assignments));
      if (result) setIsDirty(false);
      return result;
    } finally {
      setIsSaving(false);
    }
  }, [assignments, onSave]);

  // Auto-save every 5 seconds when dirty
  useEffect(() => {
    if (!isDirty) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveNow();
    }, 5000);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [isDirty, saveNow]);

  return {
    assignments,
    assignEmployee,
    removeFromStation,
    clearAll,
    getStationEmployees,
    getAssignedEmployeeIds,
    saveNow,
    isDirty,
    isSaving,
  };
}
