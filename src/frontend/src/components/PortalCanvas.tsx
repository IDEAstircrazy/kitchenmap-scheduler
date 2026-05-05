import type { Assignment, KitchenLayout, Station } from "@/backend";
import { cn } from "@/lib/utils";
import { STATION_TYPE_ICONS } from "../types";

interface PortalCanvasProps {
  layout: KitchenLayout;
  assignments: Assignment[];
}

function StationCard({
  station,
  isAssigned,
}: {
  station: Station;
  isAssigned: boolean;
}) {
  const icon =
    STATION_TYPE_ICONS[
      station.stationType as keyof typeof STATION_TYPE_ICONS
    ] ?? "⭐";

  return (
    <div
      data-ocid={`portal.station.${station.id}`}
      style={{
        position: "absolute",
        left: station.x,
        top: station.y,
        width: station.width,
        height: station.height,
      }}
      className={cn(
        "rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all",
        isAssigned
          ? "border-primary bg-primary/10 shadow-lg shadow-primary/20"
          : "border-border bg-muted/20 opacity-40",
      )}
    >
      {/* Assigned glow ring */}
      {isAssigned && (
        <div className="absolute inset-0 rounded-lg ring-2 ring-primary/30 ring-offset-0 pointer-events-none" />
      )}

      <span className="text-xl leading-none">{icon}</span>
      <span
        className={cn(
          "text-[11px] font-semibold uppercase tracking-wide leading-tight text-center px-1 line-clamp-2",
          isAssigned ? "text-primary" : "text-muted-foreground",
        )}
      >
        {station.stationLabel}
      </span>

      {isAssigned && (
        <span className="text-[10px] font-semibold text-primary mt-0.5">
          Assigned
        </span>
      )}
    </div>
  );
}

export function PortalCanvas({ layout, assignments }: PortalCanvasProps) {
  // Show all stations that have at least one employee assigned
  const assignedStationIds = new Set<string>(
    assignments.filter((a) => a.employeeIds.length > 0).map((a) => a.stationId),
  );

  // Compute canvas bounding box
  const canvasWidth =
    layout.stations.reduce((max, s) => Math.max(max, s.x + s.width), 0) + 24;
  const canvasHeight =
    layout.stations.reduce((max, s) => Math.max(max, s.y + s.height), 0) + 24;

  return (
    <div
      data-ocid="portal.canvas"
      className="w-full overflow-x-auto rounded-xl border border-border bg-card"
    >
      {/* Background image */}
      <div
        className="relative mx-auto"
        style={{ width: canvasWidth, height: Math.max(canvasHeight, 280) }}
      >
        {layout.backgroundImageUrl && (
          <img
            src={layout.backgroundImageUrl}
            alt="Kitchen floorplan"
            className="absolute inset-0 w-full h-full object-cover rounded-xl opacity-10"
          />
        )}

        {/* Stations */}
        {layout.stations.map((station) => (
          <StationCard
            key={station.id}
            station={station}
            isAssigned={assignedStationIds.has(station.id)}
          />
        ))}

        {/* Empty canvas fallback */}
        {layout.stations.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">
              No stations in this layout
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-2 border-t border-border">
        <span className="flex items-center gap-1.5 text-xs text-primary">
          <span className="w-3 h-3 rounded-sm border-2 border-primary bg-primary/10 inline-block" />
          Staffed station
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="w-3 h-3 rounded-sm border-2 border-border bg-muted/20 inline-block opacity-50" />
          Unstaffed
        </span>
      </div>
    </div>
  );
}
