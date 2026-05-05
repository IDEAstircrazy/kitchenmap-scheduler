import type { Employee, KitchenLayout } from "@/backend";
import { cn } from "@/lib/utils";
import { StationDropZone } from "./StationDropZone";

interface ScheduleCanvasProps {
  layout: KitchenLayout | null;
  getStationEmployees: (stationId: string) => Employee[];
  onRemoveEmployee: (employeeId: string, stationId: string) => void;
}

export function ScheduleCanvas({
  layout,
  getStationEmployees,
  onRemoveEmployee,
}: ScheduleCanvasProps) {
  if (!layout) {
    return (
      <div
        className="flex-1 flex items-center justify-center"
        data-ocid="schedule.canvas.loading_state"
      >
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-3 animate-pulse">
            <span className="text-2xl">🔪</span>
          </div>
          <p className="text-sm text-muted-foreground">Loading kitchen map…</p>
        </div>
      </div>
    );
  }

  if (layout.stations.length === 0) {
    return (
      <div
        className="flex-1 flex items-center justify-center"
        data-ocid="schedule.canvas.empty_state"
      >
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🏗️</span>
          </div>
          <p className="text-sm font-medium text-foreground mb-1">
            No stations yet
          </p>
          <p className="text-xs text-muted-foreground">
            Build your kitchen layout first
          </p>
        </div>
      </div>
    );
  }

  // Compute canvas size from stations
  const maxRight = Math.max(...layout.stations.map((s) => s.x + s.width));
  const maxBottom = Math.max(...layout.stations.map((s) => s.y + s.height));
  const canvasWidth = Math.max(maxRight + 40, 800);
  const canvasHeight = Math.max(maxBottom + 40, 500);

  return (
    <div className="flex-1 overflow-auto p-4" data-ocid="schedule.canvas">
      <div
        className={cn(
          "relative rounded-xl overflow-hidden",
          !layout.backgroundImageUrl && "bg-muted/20 border border-border/50",
        )}
        style={{ width: canvasWidth, height: canvasHeight, minWidth: "100%" }}
      >
        {/* Background floorplan image */}
        {layout.backgroundImageUrl && (
          <img
            src={layout.backgroundImageUrl}
            alt="Kitchen floorplan"
            className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
          />
        )}

        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Stations */}
        {layout.stations.map((station, i) => (
          <StationDropZone
            key={station.id}
            station={station}
            assignedEmployees={getStationEmployees(station.id)}
            onRemoveEmployee={(empId) => onRemoveEmployee(empId, station.id)}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
