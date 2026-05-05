import type { Employee } from "@/backend";
import { Availability } from "@/backend";
import { cn } from "@/lib/utils";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Check } from "lucide-react";

const AVAIL_DOT: Record<Availability, string> = {
  [Availability.Available]: "bg-success ring-success/30",
  [Availability.Pending]: "bg-warning ring-warning/30",
  [Availability.Unavailable]: "bg-destructive ring-destructive/30",
};

const AVAIL_LABEL: Record<Availability, string> = {
  [Availability.Available]: "Available",
  [Availability.Pending]: "Pending",
  [Availability.Unavailable]: "Unavailable",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

const AVATAR_COLORS = [
  "from-primary/60 to-primary/30",
  "from-secondary/60 to-secondary/30",
  "from-accent/60 to-accent/30",
  "from-warning/60 to-warning/30",
];

function hashColor(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

interface EmployeeAvatarCardProps {
  employee: Employee;
  isAssigned: boolean;
  /** compact = small avatar in drop zone */
  compact?: boolean;
  dataOcid?: string;
  onClick?: () => void;
}

export function EmployeeAvatarCard({
  employee,
  isAssigned,
  compact = false,
  dataOcid,
  onClick,
}: EmployeeAvatarCardProps) {
  const id = employee.id.toString();
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `employee-${id}`,
      data: { employeeId: id, employee },
      disabled: isAssigned,
    });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-ocid={dataOcid}
        title={`Remove ${employee.name}`}
        className="group relative inline-flex items-center justify-center w-9 h-9 rounded-full ring-2 ring-card cursor-pointer"
        aria-label={`Remove ${employee.name} from station`}
      >
        <div
          className={cn(
            "w-full h-full rounded-full bg-gradient-to-br flex items-center justify-center text-xs font-bold text-primary-foreground overflow-hidden",
            hashColor(id),
          )}
        >
          {employee.photoUrl ? (
            <img
              src={employee.photoUrl}
              alt={employee.name}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            getInitials(employee.name)
          )}
        </div>
        <span className="absolute inset-0 rounded-full bg-destructive/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <span className="text-white text-xs font-bold">✕</span>
        </span>
      </button>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      data-ocid={dataOcid}
      className={cn(
        "flex flex-col items-center gap-1.5 p-2 rounded-xl cursor-grab select-none transition-all duration-200",
        "hover:bg-muted/50 active:cursor-grabbing",
        isDragging && "opacity-30 scale-95",
        isAssigned && "opacity-50 cursor-default",
      )}
      aria-label={`${employee.name}, ${employee.role}, ${AVAIL_LABEL[employee.availability as Availability]}`}
    >
      <div className="relative">
        <div
          className={cn(
            "w-14 h-14 rounded-full bg-gradient-to-br flex items-center justify-center text-base font-bold text-primary-foreground overflow-hidden ring-2 ring-border",
            hashColor(id),
          )}
        >
          {employee.photoUrl ? (
            <img
              src={employee.photoUrl}
              alt={employee.name}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            getInitials(employee.name)
          )}
        </div>
        {/* Availability dot */}
        <span
          className={cn(
            "absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full ring-2 ring-card",
            AVAIL_DOT[employee.availability as Availability],
          )}
        />
        {/* Assigned checkmark */}
        {isAssigned && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center ring-2 ring-card">
            <Check className="w-3 h-3 text-primary-foreground" />
          </span>
        )}
      </div>
      <div className="text-center min-w-0 w-full">
        <p
          className={cn(
            "text-xs font-medium truncate",
            isAssigned ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {employee.name}
        </p>
        <p className="text-[10px] text-muted-foreground truncate">
          {employee.role}
        </p>
      </div>
    </div>
  );
}

/** Shown while dragging — the floating overlay */
export function EmployeeDragOverlay({
  employee,
}: {
  employee: Employee;
}) {
  const id = employee.id.toString();
  return (
    <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-card border border-primary/40 shadow-elevated cursor-grabbing">
      <div
        className={cn(
          "w-14 h-14 rounded-full bg-gradient-to-br flex items-center justify-center text-base font-bold text-primary-foreground overflow-hidden ring-2 ring-primary",
          hashColor(id),
        )}
      >
        {employee.photoUrl ? (
          <img
            src={employee.photoUrl}
            alt={employee.name}
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          getInitials(employee.name)
        )}
      </div>
      <p className="text-xs font-medium text-foreground">{employee.name}</p>
    </div>
  );
}
