import { Availability } from "@/backend";
import type {
  CreateEmployeeArgs,
  Employee,
  RestaurantId,
  UpdateEmployeeArgs,
} from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Camera, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import {
  useCreateEmployee,
  useDeleteEmployee,
  useUpdateEmployee,
} from "../hooks/useEmployeeQueries";
import { EmployeeAvatar } from "./EmployeeCard";

const ROLES = [
  "Grill",
  "Prep",
  "Expo",
  "Dishwasher",
  "Line Cook",
  "Sous Chef",
  "Other",
];

const SKILL_OPTIONS = [
  "Knife Skills",
  "Grill Master",
  "Fryer",
  "Plating",
  "Baking",
  "Butchery",
  "Sauté",
  "Cold Line",
  "Expo",
  "Dish",
  "Expediting",
  "Bar",
  "Prep",
  "Inventory",
];

interface EmployeeFormProps {
  open: boolean;
  onClose: () => void;
  restaurantId: RestaurantId;
  employee?: Employee | null;
  onDeleted?: () => void;
}

interface FormState {
  name: string;
  role: string;
  skills: string[];
  availability: Availability;
  hourlyRate: string;
  photoUrl: string;
  photoPreview: string;
  uploadingPhoto: boolean;
}

function buildInitialState(employee?: Employee | null): FormState {
  return {
    name: employee?.name ?? "",
    role: employee?.role ?? "",
    skills: employee?.skills ?? [],
    availability: employee?.availability ?? Availability.Available,
    hourlyRate: employee?.hourlyRate ? String(employee.hourlyRate) : "",
    photoUrl: employee?.photoUrl ?? "",
    photoPreview: employee?.photoUrl ?? "",
    uploadingPhoto: false,
  };
}

export default function EmployeeForm({
  open,
  onClose,
  restaurantId,
  employee,
  onDeleted,
}: EmployeeFormProps) {
  const isEditing = !!employee;
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(employee),
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const deleteEmployee = useDeleteEmployee();

  // Reset form when employee changes
  const prevEmployee = useRef<Employee | null | undefined>(null);
  if (prevEmployee.current !== employee) {
    prevEmployee.current = employee;
    const next = buildInitialState(employee);
    // Only reset if values differ to avoid re-render loop
    if (JSON.stringify(next) !== JSON.stringify(form)) {
      setForm(next);
      setErrors({});
      setShowDeleteConfirm(false);
    }
  }

  function toggleSkill(skill: string) {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill)
        ? f.skills.filter((s) => s !== skill)
        : [...f.skills, skill],
    }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.role) e.role = "Role is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handlePhotoSelect(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = e.target?.result as string;
      setForm((f) => ({ ...f, photoPreview: preview, uploadingPhoto: true }));
    };
    reader.readAsDataURL(file);
    // For now store as data URL; in production ExternalBlob upload would be used
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const { ExternalBlob } = await import("@/backend");
    const blob = ExternalBlob.fromBytes(bytes);
    const url = blob.getDirectURL();
    setForm((f) => ({ ...f, photoUrl: url, uploadingPhoto: false }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const hourlyRate = Number.parseFloat(form.hourlyRate) || 0;

    if (isEditing && employee) {
      const args: UpdateEmployeeArgs = {
        id: employee.id,
        active: employee.active,
        name: form.name.trim(),
        role: form.role,
        skills: form.skills,
        availability: form.availability,
        hourlyRate,
        photoUrl: form.photoUrl || undefined,
      };
      await updateEmployee.mutateAsync(args);
    } else {
      const args: CreateEmployeeArgs = {
        restaurantId,
        name: form.name.trim(),
        role: form.role,
        skills: form.skills,
        availability: form.availability,
        hourlyRate,
        photoUrl: form.photoUrl || undefined,
      };
      await createEmployee.mutateAsync(args);
    }
    onClose();
  }

  async function handleDelete() {
    if (!employee) return;
    await deleteEmployee.mutateAsync(employee.id);
    setShowDeleteConfirm(false);
    onDeleted?.();
    onClose();
  }

  const isPending =
    createEmployee.isPending ||
    updateEmployee.isPending ||
    deleteEmployee.isPending;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg bg-card border-l border-border overflow-y-auto"
        data-ocid="employee_form.sheet"
      >
        <SheetHeader className="pb-4 border-b border-border">
          <SheetTitle className="font-display text-lg">
            {isEditing ? "Edit Employee" : "Add Employee"}
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="py-6 flex flex-col gap-6">
          {/* Photo upload */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              className="relative group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload photo"
              data-ocid="employee_form.upload_button"
            >
              <EmployeeAvatar
                name={form.name || "?"}
                photoUrl={form.photoPreview || undefined}
                size="lg"
              />
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {form.uploadingPhoto ? (
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                ) : (
                  <Camera className="w-6 h-6 text-white" />
                )}
              </div>
            </button>
            <p className="text-xs text-muted-foreground">
              Click to upload photo
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePhotoSelect(file);
              }}
            />
          </div>

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="emp-name" className="text-sm font-medium">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="emp-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Maria Lopez"
              className="bg-background"
              data-ocid="employee_form.name_input"
            />
            {errors.name && (
              <p
                className="text-xs text-destructive"
                data-ocid="employee_form.name_field_error"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Role */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm font-medium">
              Role <span className="text-destructive">*</span>
            </Label>
            <Select
              value={form.role}
              onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}
            >
              <SelectTrigger
                className="bg-background"
                data-ocid="employee_form.role_select"
              >
                <SelectValue placeholder="Select role..." />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.role && (
              <p
                className="text-xs text-destructive"
                data-ocid="employee_form.role_field_error"
              >
                {errors.role}
              </p>
            )}
          </div>

          {/* Skills */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Skills</Label>
            <div
              className="flex flex-wrap gap-2"
              data-ocid="employee_form.skills_input"
            >
              {SKILL_OPTIONS.map((skill) => {
                const active = form.skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-smooth border ${
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted text-muted-foreground border-transparent hover:border-border"
                    }`}
                  >
                    {skill}
                    {active && <X className="inline ml-1 w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Availability</Label>
            <div
              className="flex gap-3"
              data-ocid="employee_form.availability_select"
            >
              {(
                [
                  {
                    value: Availability.Available,
                    label: "Available",
                    color: "text-success",
                    dot: "bg-success",
                  },
                  {
                    value: Availability.Pending,
                    label: "Pending",
                    color: "text-warning",
                    dot: "bg-warning",
                  },
                  {
                    value: Availability.Unavailable,
                    label: "Unavailable",
                    color: "text-destructive",
                    dot: "bg-destructive",
                  },
                ] as const
              ).map(({ value, label, color, dot }) => (
                <label
                  key={value}
                  className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border transition-smooth ${
                    form.availability === value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-border/80"
                  }`}
                >
                  <input
                    type="radio"
                    name="availability"
                    value={value}
                    checked={form.availability === value}
                    onChange={() =>
                      setForm((f) => ({ ...f, availability: value }))
                    }
                    className="sr-only"
                  />
                  <span className={`w-2 h-2 rounded-full ${dot}`} />
                  <span className={`text-xs font-medium ${color}`}>
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Hourly Rate */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="emp-rate" className="text-sm font-medium">
              Hourly Rate (USD)
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="emp-rate"
                type="number"
                min="0"
                step="0.50"
                value={form.hourlyRate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, hourlyRate: e.target.value }))
                }
                placeholder="0.00"
                className="bg-background pl-7"
                data-ocid="employee_form.rate_input"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-2">
            <Button
              type="submit"
              className="w-full"
              disabled={isPending || form.uploadingPhoto}
              data-ocid="employee_form.submit_button"
            >
              {isPending && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
              {isEditing ? "Save Changes" : "Add Employee"}
            </Button>
            {isEditing && !showDeleteConfirm && (
              <Button
                type="button"
                variant="ghost"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => setShowDeleteConfirm(true)}
                data-ocid="employee_form.delete_button"
              >
                Remove Employee
              </Button>
            )}
            {isEditing && showDeleteConfirm && (
              <div
                className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 flex flex-col gap-3"
                data-ocid="employee_form.dialog"
              >
                <p className="text-sm text-foreground">
                  Are you sure you want to remove{" "}
                  <span className="font-semibold">{employee?.name}</span>?
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    className="flex-1"
                    onClick={handleDelete}
                    disabled={deleteEmployee.isPending}
                    data-ocid="employee_form.confirm_button"
                  >
                    {deleteEmployee.isPending && (
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                    )}
                    Yes, Remove
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowDeleteConfirm(false)}
                    data-ocid="employee_form.cancel_button"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
