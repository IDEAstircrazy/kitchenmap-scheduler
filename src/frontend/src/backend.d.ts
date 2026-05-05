import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CreateRestaurantArgs {
    name: string;
    address: string;
}
export type LayoutId = bigint;
export type Timestamp = bigint;
export interface CreateScheduleArgs {
    kitchenLayoutId: LayoutId;
    restaurantId: RestaurantId;
    shiftLabel: string;
    shiftDate: string;
}
export interface Schedule {
    id: ScheduleId;
    status: ScheduleStatus;
    assignments: Array<Assignment>;
    createdAt: Timestamp;
    kitchenLayoutId: LayoutId;
    restaurantId: RestaurantId;
    shiftLabel: string;
    updatedAt: Timestamp;
    shiftDate: string;
}
export type RestaurantId = bigint;
export interface Restaurant {
    id: RestaurantId;
    employeeCount: bigint;
    ownerId: Principal;
    name: string;
    createdAt: Timestamp;
    scheduleCount: bigint;
    address: string;
    managerIds: Array<Principal>;
}
export interface CreateEmployeeArgs {
    name: string;
    role: string;
    hourlyRate: number;
    photoUrl?: string;
    restaurantId: RestaurantId;
    availability: Availability;
    skills: Array<string>;
}
export interface UpdateEmployeeArgs {
    id: EmployeeId;
    active: boolean;
    name: string;
    role: string;
    hourlyRate: number;
    photoUrl?: string;
    availability: Availability;
    skills: Array<string>;
}
export interface UpdateRestaurantArgs {
    id: RestaurantId;
    name: string;
    address: string;
}
export type ScheduleId = bigint;
export interface UserRoleEntry {
    role: UserRole;
    restaurantId: RestaurantId;
}
export type EmployeeId = bigint;
export interface UpdateLayoutArgs {
    id: LayoutId;
    backgroundImageUrl?: string;
    name: string;
    stations: Array<Station>;
}
export interface KitchenLayout {
    id: LayoutId;
    backgroundImageUrl?: string;
    name: string;
    createdAt: Timestamp;
    stations: Array<Station>;
    restaurantId: RestaurantId;
    updatedAt: Timestamp;
}
export interface UpdateScheduleArgs {
    id: ScheduleId;
    kitchenLayoutId: LayoutId;
    shiftLabel: string;
    shiftDate: string;
}
export type StationId = string;
export interface Station {
    x: number;
    y: number;
    id: StationId;
    height: number;
    icon: string;
    width: number;
    stationLabel: string;
    stationType: string;
}
export interface Employee {
    id: EmployeeId;
    active: boolean;
    name: string;
    role: string;
    hourlyRate: number;
    photoUrl?: string;
    restaurantId: RestaurantId;
    availability: Availability;
    skills: Array<string>;
}
export interface CreateLayoutArgs {
    backgroundImageUrl?: string;
    name: string;
    stations: Array<Station>;
    restaurantId: RestaurantId;
}
export interface Assignment {
    stationId: StationId;
    employeeIds: Array<EmployeeId>;
}
export enum Availability {
    Available = "Available",
    Unavailable = "Unavailable",
    Pending = "Pending"
}
export enum ScheduleStatus {
    Draft = "Draft",
    Published = "Published"
}
export enum UserRole {
    Employee = "Employee",
    Owner = "Owner",
    Manager = "Manager"
}
export interface backendInterface {
    addManager(restaurantId: RestaurantId, manager: Principal): Promise<boolean>;
    assignRole(restaurantId: RestaurantId, target: Principal, role: UserRole): Promise<boolean>;
    createEmployee(args: CreateEmployeeArgs): Promise<Employee>;
    createLayout(args: CreateLayoutArgs): Promise<KitchenLayout>;
    createRestaurant(args: CreateRestaurantArgs): Promise<Restaurant>;
    createSchedule(args: CreateScheduleArgs): Promise<Schedule>;
    deleteEmployee(id: EmployeeId): Promise<boolean>;
    deleteLayout(id: LayoutId): Promise<boolean>;
    deleteRestaurant(id: RestaurantId): Promise<boolean>;
    deleteSchedule(id: ScheduleId): Promise<boolean>;
    getAssignedEmployees(scheduleId: ScheduleId): Promise<Array<Employee>>;
    getEmployee(id: EmployeeId): Promise<Employee | null>;
    getLayout(id: LayoutId): Promise<KitchenLayout | null>;
    getMyRole(restaurantId: RestaurantId): Promise<UserRoleEntry | null>;
    getMySchedule(restaurantId: RestaurantId, employeeId: EmployeeId): Promise<Array<Schedule>>;
    getRestaurant(id: RestaurantId): Promise<Restaurant | null>;
    getSchedule(id: ScheduleId): Promise<Schedule | null>;
    getUsersByRestaurant(restaurantId: RestaurantId): Promise<Array<[Principal, UserRole]>>;
    listEmployees(restaurantId: RestaurantId): Promise<Array<Employee>>;
    listLayouts(restaurantId: RestaurantId): Promise<Array<KitchenLayout>>;
    listMyRestaurants(): Promise<Array<Restaurant>>;
    listSchedules(restaurantId: RestaurantId): Promise<Array<Schedule>>;
    publishSchedule(scheduleId: ScheduleId): Promise<boolean>;
    removeManager(restaurantId: RestaurantId, manager: Principal): Promise<boolean>;
    updateAssignments(scheduleId: ScheduleId, assignments: Array<Assignment>): Promise<boolean>;
    updateEmployee(args: UpdateEmployeeArgs): Promise<boolean>;
    updateLayout(args: UpdateLayoutArgs): Promise<boolean>;
    updateRestaurant(args: UpdateRestaurantArgs): Promise<boolean>;
    updateSchedule(args: UpdateScheduleArgs): Promise<boolean>;
}
