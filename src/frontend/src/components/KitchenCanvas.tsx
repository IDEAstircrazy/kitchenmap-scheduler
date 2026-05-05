import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { STATION_TYPE_ICONS, type Station } from "../types";
import type { ToolbarStation } from "./StationToolbar";

const MIN_W = 120;
const MIN_H = 80;
const SNAP = 8;

function snap(v: number) {
  return Math.round(v / SNAP) * SNAP;
}

type Handle = "nw" | "ne" | "sw" | "se";

interface DragState {
  type: "move" | "resize";
  stationId: string;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  handle?: Handle;
}

interface GhostState {
  station: ToolbarStation;
  x: number;
  y: number;
}

interface StationNodeProps {
  station: Station;
  selected: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.PointerEvent, station: Station) => void;
  onResizeStart: (
    e: React.PointerEvent,
    station: Station,
    handle: Handle,
  ) => void;
  onLabelChange: (id: string, label: string) => void;
}

function StationNode({
  station,
  selected,
  onSelect,
  onDelete,
  onDragStart,
  onResizeStart,
  onLabelChange,
}: StationNodeProps) {
  const [editing, setEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState(station.stationLabel);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftLabel(station.stationLabel);
  }, [station.stationLabel]);

  const commitLabel = () => {
    const trimmed = draftLabel.trim() || station.stationLabel;
    onLabelChange(station.id, trimmed);
    setEditing(false);
  };

  const handles: Handle[] = ["nw", "ne", "sw", "se"];
  const handlePositions: Record<Handle, string> = {
    nw: "-top-1.5 -left-1.5 cursor-nw-resize",
    ne: "-top-1.5 -right-1.5 cursor-ne-resize",
    sw: "-bottom-1.5 -left-1.5 cursor-sw-resize",
    se: "-bottom-1.5 -right-1.5 cursor-se-resize",
  };

  return (
    <div
      data-ocid={`kitchen.station.${station.id}`}
      className={cn(
        "absolute flex flex-col items-center justify-center group rounded-lg select-none",
        "border-2 transition-colors duration-150 overflow-hidden",
        selected
          ? "border-primary shadow-[0_0_0_2px_oklch(0.68_0.18_142/0.35)]"
          : "border-border hover:border-primary/40",
        "cursor-grab active:cursor-grabbing",
      )}
      style={{
        left: station.x,
        top: station.y,
        width: station.width,
        height: station.height,
        backgroundColor: station.color ?? "oklch(0.93 0.02 142)",
        touchAction: "none",
      }}
      onPointerDown={(e) => {
        if (editing) return;
        onSelect(station.id);
        onDragStart(e, station);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditing(true);
        setTimeout(() => inputRef.current?.select(), 10);
      }}
    >
      {/* Icon */}
      <span className="text-2xl leading-none mb-1 pointer-events-none">
        {STATION_TYPE_ICONS[station.type] ?? "⭐"}
      </span>

      {/* Label */}
      {editing ? (
        <input
          ref={inputRef}
          value={draftLabel}
          onChange={(e) => setDraftLabel(e.target.value)}
          onBlur={commitLabel}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitLabel();
            if (e.key === "Escape") {
              setDraftLabel(station.stationLabel);
              setEditing(false);
            }
          }}
          onClick={(e) => e.stopPropagation()}
          className="w-full text-center text-xs font-semibold bg-transparent text-foreground border-b border-primary outline-none px-1"
          style={{ maxWidth: station.width - 16 }}
          data-ocid={`kitchen.station.${station.id}.label_input`}
        />
      ) : (
        <span
          className="text-xs font-semibold text-foreground uppercase tracking-wide text-center px-2 leading-tight pointer-events-none"
          style={{ maxWidth: station.width - 8, wordBreak: "break-word" }}
        >
          {station.stationLabel}
        </span>
      )}

      {/* Delete btn — only when selected */}
      {selected && (
        <button
          type="button"
          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-destructive/80 hover:bg-destructive flex items-center justify-center text-destructive-foreground text-[10px] font-bold transition-colors"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(station.id);
          }}
          data-ocid={`kitchen.station.${station.id}.delete_button`}
          aria-label="Delete station"
        >
          ✕
        </button>
      )}

      {/* Resize handles — only when selected */}
      {selected &&
        handles.map((h) => (
          <div
            key={h}
            className={cn(
              "absolute w-3 h-3 rounded-full bg-primary border-2 border-card z-10",
              handlePositions[h],
            )}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeStart(e, station, h);
            }}
          />
        ))}
    </div>
  );
}

interface KitchenCanvasProps {
  stations: Station[];
  backgroundImageUrl?: string;
  onStationsChange: (stations: Station[]) => void;
  /** Called when toolbar item is dragged onto canvas */
  onToolbarDrop: (station: ToolbarStation, x: number, y: number) => void;
  /** Pass through of toolbar drag ghost — from parent pointer events */
  toolbarGhost?: GhostState | null;
  onCanvasPointerUp?: (e: React.PointerEvent) => void;
  onCanvasPointerMove?: (e: React.PointerEvent) => void;
}

export function KitchenCanvas({
  stations,
  backgroundImageUrl,
  onStationsChange,
  toolbarGhost,
  onCanvasPointerUp,
  onCanvasPointerMove,
}: KitchenCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Deselect on canvas click
  const handleCanvasPointerDown = (e: React.PointerEvent) => {
    if (e.target === canvasRef.current) {
      setSelectedId(null);
    }
  };

  /* ─── Station drag-move ─────────────────────────── */
  const handleStationDragStart = useCallback(
    (e: React.PointerEvent, station: Station) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        type: "move",
        stationId: station.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: station.x,
        origY: station.y,
        origW: station.width,
        origH: station.height,
      };
    },
    [],
  );

  /* ─── Resize handle drag ────────────────────────── */
  const handleResizeStart = useCallback(
    (e: React.PointerEvent, station: Station, handle: Handle) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        type: "resize",
        stationId: station.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: station.x,
        origY: station.y,
        origW: station.width,
        origH: station.height,
        handle,
      };
    },
    [],
  );

  /* ─── Global pointer move on canvas ─────────────── */
  const handleCanvasPointerMove = (e: React.PointerEvent) => {
    onCanvasPointerMove?.(e);
    if (!dragRef.current) return;
    const {
      type,
      stationId,
      startX,
      startY,
      origX,
      origY,
      origW,
      origH,
      handle,
    } = dragRef.current;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    onStationsChange(
      stations.map((s) => {
        if (s.id !== stationId) return s;
        if (type === "move") {
          const canvas = canvasRef.current;
          const maxX = canvas ? canvas.clientWidth - s.width : 9999;
          const maxY = canvas ? canvas.clientHeight - s.height : 9999;
          return {
            ...s,
            x: snap(Math.max(0, Math.min(maxX, origX + dx))),
            y: snap(Math.max(0, Math.min(maxY, origY + dy))),
          };
        }
        // resize
        let newX = origX;
        let newY = origY;
        let newW = origW;
        let newH = origH;
        if (handle === "se") {
          newW = snap(Math.max(MIN_W, origW + dx));
          newH = snap(Math.max(MIN_H, origH + dy));
        } else if (handle === "sw") {
          newW = snap(Math.max(MIN_W, origW - dx));
          newH = snap(Math.max(MIN_H, origH + dy));
          newX = origX + origW - newW;
        } else if (handle === "ne") {
          newW = snap(Math.max(MIN_W, origW + dx));
          newH = snap(Math.max(MIN_H, origH - dy));
          newY = origY + origH - newH;
        } else if (handle === "nw") {
          newW = snap(Math.max(MIN_W, origW - dx));
          newH = snap(Math.max(MIN_H, origH - dy));
          newX = origX + origW - newW;
          newY = origY + origH - newH;
        }
        return { ...s, x: newX, y: newY, width: newW, height: newH };
      }),
    );
  };

  const handleCanvasPointerUp = (e: React.PointerEvent) => {
    onCanvasPointerUp?.(e);
    dragRef.current = null;
  };

  const handleDelete = useCallback(
    (id: string) => {
      onStationsChange(stations.filter((s) => s.id !== id));
      setSelectedId(null);
    },
    [stations, onStationsChange],
  );

  const handleLabelChange = useCallback(
    (id: string, label: string) => {
      onStationsChange(
        stations.map((s) => (s.id === id ? { ...s, stationLabel: label } : s)),
      );
    },
    [stations, onStationsChange],
  );

  // Keyboard delete
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (selectedId && (e.key === "Delete" || e.key === "Backspace")) {
        const active = document.activeElement;
        if (
          active &&
          (active.tagName === "INPUT" || active.tagName === "TEXTAREA")
        )
          return;
        handleDelete(selectedId);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedId, handleDelete]);

  return (
    <div
      ref={canvasRef}
      data-ocid="kitchen.canvas"
      className={cn(
        "relative flex-1 overflow-hidden rounded-xl border border-border",
        "bg-[oklch(0.96_0.005_142)]",
        isDragOver && "ring-2 ring-primary/60",
      )}
      style={{
        backgroundImage: backgroundImageUrl
          ? `url(${backgroundImageUrl})`
          : `
            radial-gradient(circle at 50% 0%, oklch(0.88 0.04 142 / 0.2), transparent 60%),
            linear-gradient(oklch(0.82 0 0 / 0.8) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.82 0 0 / 0.8) 1px, transparent 1px)
          `,
        backgroundSize: backgroundImageUrl
          ? "cover"
          : "auto, 32px 32px, 32px 32px",
        backgroundPosition: backgroundImageUrl
          ? "center"
          : "auto, -1px -1px, -1px -1px",
        touchAction: "none",
      }}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerLeave={handleCanvasPointerUp}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={() => setIsDragOver(false)}
    >
      {/* Grid overlay hint */}
      {!backgroundImageUrl && stations.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-4xl mb-3">🏗️</p>
            <p className="text-sm font-medium text-muted-foreground">
              Drag stations from the toolbar
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Or upload a floorplan image as background
            </p>
          </div>
        </div>
      )}

      {/* Stations */}
      {stations.map((station) => (
        <StationNode
          key={station.id}
          station={station}
          selected={selectedId === station.id}
          onSelect={setSelectedId}
          onDelete={handleDelete}
          onDragStart={handleStationDragStart}
          onResizeStart={handleResizeStart}
          onLabelChange={handleLabelChange}
        />
      ))}

      {/* Toolbar ghost preview */}
      {toolbarGhost && (
        <div
          className="absolute pointer-events-none flex flex-col items-center justify-center rounded-lg border-2 border-primary/60 bg-primary/10 backdrop-blur-sm"
          style={{
            left: toolbarGhost.x,
            top: toolbarGhost.y,
            width: 160,
            height: 100,
            transform: "translate(-50%, -50%)",
          }}
        >
          <span className="text-2xl">{toolbarGhost.station.icon}</span>
          <span className="text-xs text-primary font-semibold mt-1">
            {toolbarGhost.station.label}
          </span>
        </div>
      )}
    </div>
  );
}
