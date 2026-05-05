import { cn } from "@/lib/utils";
import type { StationType } from "../types";

export interface ToolbarStation {
  type: StationType;
  label: string;
  icon: string;
  color: string;
}

export const TOOLBAR_STATIONS: ToolbarStation[] = [
  { type: "grill", label: "Grill", icon: "🔥", color: "oklch(0.55 0.18 25)" },
  { type: "fryer", label: "Fryer", icon: "🍳", color: "oklch(0.6 0.14 50)" },
  {
    type: "prep",
    label: "Prep Table",
    icon: "🔪",
    color: "oklch(0.55 0.12 230)",
  },
  { type: "expo", label: "Expo", icon: "📋", color: "oklch(0.52 0.15 280)" },
  { type: "dish", label: "Dish Pit", icon: "🍽️", color: "oklch(0.5 0.1 200)" },
  { type: "salad", label: "Salad", icon: "🥗", color: "oklch(0.6 0.18 142)" },
  { type: "bar", label: "Bar", icon: "🍺", color: "oklch(0.58 0.15 60)" },
  { type: "custom", label: "Custom", icon: "⭐", color: "oklch(0.55 0.0 0)" },
];

interface ToolbarItemProps {
  station: ToolbarStation;
  onPointerDown: (e: React.PointerEvent, station: ToolbarStation) => void;
}

function ToolbarItem({ station, onPointerDown }: ToolbarItemProps) {
  return (
    <div
      data-ocid={`kitchen.toolbar.${station.type}`}
      className={cn(
        "group flex flex-col items-center gap-1.5 px-2 py-3 rounded-lg cursor-grab",
        "bg-card border border-border hover:border-primary/50 hover:bg-primary/5",
        "transition-all duration-150 select-none active:cursor-grabbing active:scale-95",
        "touch-none",
      )}
      onPointerDown={(e) => onPointerDown(e, station)}
      title={`Drag to add ${station.label}`}
    >
      <span className="text-2xl leading-none">{station.icon}</span>
      <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground leading-tight text-center">
        {station.label}
      </span>
    </div>
  );
}

interface StationToolbarProps {
  onPointerDown: (e: React.PointerEvent, station: ToolbarStation) => void;
  onFloorplanUpload: (file: File) => void;
  isUploading?: boolean;
}

export function StationToolbar({
  onPointerDown,
  onFloorplanUpload,
  isUploading,
}: StationToolbarProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFloorplanUpload(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith("image/")) onFloorplanUpload(file);
  };

  return (
    <aside
      className="w-[88px] shrink-0 flex flex-col gap-2 overflow-y-auto py-3 px-2 bg-card border-r border-border"
      data-ocid="kitchen.toolbar.panel"
    >
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-center mb-1">
        Stations
      </p>

      {TOOLBAR_STATIONS.map((s) => (
        <ToolbarItem key={s.type} station={s} onPointerDown={onPointerDown} />
      ))}

      {/* Divider */}
      <div className="border-t border-border my-1" />

      {/* Floorplan upload */}
      <label
        className={cn(
          "flex flex-col items-center gap-1.5 px-2 py-3 rounded-lg cursor-pointer",
          "bg-card border border-dashed border-border hover:border-secondary/50 hover:bg-secondary/5",
          "transition-all duration-150 select-none text-center",
          isUploading && "opacity-60 pointer-events-none",
        )}
        data-ocid="kitchen.floorplan.upload_button"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        title="Upload floorplan image"
      >
        <span className="text-xl leading-none">{isUploading ? "⏳" : "🗺️"}</span>
        <span className="text-[10px] font-medium text-muted-foreground leading-tight">
          {isUploading ? "Uploading…" : "Floorplan"}
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFileChange}
          data-ocid="kitchen.floorplan.input"
        />
      </label>
    </aside>
  );
}
