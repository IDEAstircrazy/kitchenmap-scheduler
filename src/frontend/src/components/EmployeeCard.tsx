import type { Availability } from "@/backend";
import type { Employee } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Edit2, Trash2 } from "lucide-react";
import { AVAILABILITY_CONFIG } from "../types";

interface EmployeeCardProps {
  employee: Employee;
  index: number;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

function EmployeeAvatar({
  name,
  photoUrl,
  size = "md",
}: {
  name: string;
  photoUrl?: string;
  size?: "md" | "lg";
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const sizeClass = size === "lg" ? "w-20 h-20 text-xl" : "w-16 h-16 text-base";

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className={`${sizeClass} rounded-full object-cover ring-2 ring-border`}
      />
    );
  }
  return (
    <div
      className={`${sizeClass} rounded-full bg-primary/20 text-primary font-semibold font-display flex items-center justify-center ring-2 ring-border`}
    >
      {initials}
    </div>
  );
}

export function AvailabilityDot({
  availability,
}: { availability: Availability }) {
  const config = AVAILABILITY_CONFIG[availability];
  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${config.dotClass} ring-2 ring-card`}
      title={config.label}
    />
  );
}

export { EmployeeAvatar };

export default function EmployeeCard({
  employee,
  index,
  onEdit,
  onDelete,
}: EmployeeCardProps) {
  const availConfig = AVAILABILITY_CONFIG[employee.availability];

  return (
    <Card
      data-ocid={`employees.item.${index}`}
      className="group relative bg-card border border-border rounded-2xl p-5 flex flex-col gap-4 hover:border-primary/40 transition-smooth cursor-pointer shadow-subtle hover:shadow-elevated"
      onClick={() => onEdit(employee)}
    >
      {/* Header row: avatar + availability dot */}
      <div className="flex items-start justify-between">
        <div className="relative">
          <EmployeeAvatar name={employee.name} photoUrl={employee.photoUrl} />
          <span className="absolute bottom-0.5 right-0.5">
            <AvailabilityDot availability={employee.availability} />
          </span>
        </div>
        {/* Action buttons — visible on hover */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-ocid={`employees.edit_button.${index}`}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(employee);
            }}
            aria-label="Edit employee"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-ocid={`employees.delete_button.${index}`}
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(employee);
            }}
            aria-label="Delete employee"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Name + role */}
      <div className="min-w-0">
        <p className="font-display font-semibold text-foreground truncate">
          {employee.name}
        </p>
        <Badge variant="secondary" className="mt-1 text-xs font-medium">
          {employee.role}
        </Badge>
      </div>

      {/* Availability */}
      <div className="flex items-center gap-1.5">
        <span className={`text-xs font-medium ${availConfig.color}`}>
          {availConfig.label}
        </span>
        {employee.hourlyRate > 0 && (
          <>
            <span className="text-muted-foreground/40 text-xs">·</span>
            <span className="text-xs text-muted-foreground">
              ${employee.hourlyRate}/hr
            </span>
          </>
        )}
      </div>

      {/* Skills */}
      {employee.skills.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {employee.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium"
            >
              {skill}
            </span>
          ))}
          {employee.skills.length > 3 && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
              +{employee.skills.length - 3}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
