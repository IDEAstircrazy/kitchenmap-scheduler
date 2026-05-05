import type { Employee, Station } from "@/backend";
import { cn } from "@/lib/utils";
import { useDroppable } from "@dnd-kit/core";
import { STATION_TYPE_ICONS } from "../types";
import type { StationType } from "../types";
import { EmployeeAvatarCard } from "./EmployeeAvatarCard";

interface StationDropZoneProps {
  station: Station;
  assignedEmployees: Employee[];
  onRemoveEmployee: (employeeId: string) => void;
  index: number;
}

export function StationDropZone({
  station,
  assignedEmployees,
  onRemoveEmployee,
  index,
}: StationDropZoneProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: `station-${station.id}`,
    data: { stationId: station.id },
  });

  const icon =
    STATION_TYPE_ICONS[(station.stationType as StationType) ?? "custom"] ??
    "⭐";

  return (
    <div
      ref={setNodeRef}
      data-ocid={`schedule.station.item.${index + 1}`}
      style={{
        position: "absolute",
        left: station.x,
        top: station.y,
        width: station.width,
        height: station.height,
      }}
      className={cn(
        "station-drop flex flex-col transition-all duration-200",
        isOver && "station-drop-active",
      )}
    >
      {/* Station header */}
      <div className="flex items-center gap-1.5 mb-auto">
        <span className="text-lg leading-none">{icon}</span>
        <span
          className={cn(
            "text-xs font-semibold uppercase tracking-wider truncate",
            isOver ? "text-primary" : "text-muted-foreground",
          )}
        >
          {station.stationLabel}
        </span>
      </div>

      {/* Drop hint */}
      {assignedEmployees.length === 0 && (
        <div
          className={cn(
            "flex-1 flex items-center justify-center text-center",
            isOver ? "opacity-0" : "opacity-100",
          )}
        >
          <span className="text-[10px] text-muted-foreground/50">
            Drop employee
          </span>
        </div>
      )}

      {/* Active drop indicator */}
      {isOver && (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-dashed border-primary/60 flex items-center justify-center">
            <span className="text-primary text-xl font-light">+</span>
          </div>
        </div>
      )}

      {/* Assigned employees row */}
      {assignedEmployees.length > 0 && !isOver && (
        <div className="mt-auto flex flex-wrap gap-1 justify-center pt-1">
          {assignedEmployees.map((emp) => (
            <EmployeeAvatarCard
              key={emp.id.toString()}
              employee={emp}
              isAssigned={false}
              compact
              dataOcid={`schedule.assigned_employee.${emp.id.toString()}`}
              onClick={() => onRemoveEmployee(emp.id.toString())}
            />
          ))}
        </div>
      )}
    </div>
  );
}
