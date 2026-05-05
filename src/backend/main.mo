import List "mo:core/List";
import Map "mo:core/Map";

import RestaurantTypes "types/restaurant";
import EmployeeTypes "types/employee";
import LayoutTypes "types/layout";
import ScheduleTypes "types/schedule";

import RestaurantApi "mixins/restaurant-api";
import EmployeeApi "mixins/employee-api";
import LayoutApi "mixins/layout-api";
import ScheduleApi "mixins/schedule-api";

actor {
  let restaurants = List.empty<RestaurantTypes.Restaurant>();
  let employees = List.empty<EmployeeTypes.Employee>();
  let layouts = List.empty<LayoutTypes.KitchenLayout>();
  let schedules = List.empty<ScheduleTypes.Schedule>();
  let userRoles = Map.empty<Principal, RestaurantTypes.UserRoleEntry>();

  // Single-element lists used as mutable Nat counters (IDs start at 1)
  let restaurantIdCounter = List.singleton<Nat>(1);
  let employeeIdCounter = List.singleton<Nat>(1);
  let layoutIdCounter = List.singleton<Nat>(1);
  let scheduleIdCounter = List.singleton<Nat>(1);

  include RestaurantApi(restaurants, userRoles, restaurantIdCounter);
  include EmployeeApi(employees, restaurants, employeeIdCounter);
  include LayoutApi(layouts, restaurants, layoutIdCounter);
  include ScheduleApi(schedules, employees, restaurants, scheduleIdCounter);
};
