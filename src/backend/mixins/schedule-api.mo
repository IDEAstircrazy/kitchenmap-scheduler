import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/schedule";
import EmployeeTypes "../types/employee";
import RestaurantTypes "../types/restaurant";
import Common "../types/common";
import ScheduleLib "../lib/schedule";
import EmployeeLib "../lib/employee";
import RestaurantLib "../lib/restaurant";

mixin (
  schedules : List.List<Types.Schedule>,
  employees : List.List<EmployeeTypes.Employee>,
  restaurants : List.List<RestaurantTypes.Restaurant>,
  scheduleIdCounter : List.List<Nat>,
) {
  public shared ({ caller }) func createSchedule(args : Types.CreateScheduleArgs) : async Types.Schedule {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    if (not RestaurantLib.hasAccess(restaurants, args.restaurantId, caller)) Runtime.trap("Not authorized");
    let schedule = ScheduleLib.createSchedule(schedules, scheduleIdCounter, args);
    RestaurantLib.incrementScheduleCount(restaurants, args.restaurantId);
    schedule
  };

  public query func getSchedule(id : Common.ScheduleId) : async ?Types.Schedule {
    ScheduleLib.getSchedule(schedules, id)
  };

  public query ({ caller }) func listSchedules(restaurantId : Common.RestaurantId) : async [Types.Schedule] {
    if (caller.isAnonymous()) return [];
    ScheduleLib.listSchedulesByRestaurant(schedules, restaurantId)
  };

  public shared ({ caller }) func updateSchedule(args : Types.UpdateScheduleArgs) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (ScheduleLib.getSchedule(schedules, args.id)) {
      case null { return false };
      case (?s) {
        if (not RestaurantLib.hasAccess(restaurants, s.restaurantId, caller)) Runtime.trap("Not authorized");
      };
    };
    ScheduleLib.updateSchedule(schedules, args)
  };

  public shared ({ caller }) func deleteSchedule(id : Common.ScheduleId) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (ScheduleLib.getSchedule(schedules, id)) {
      case null { return false };
      case (?s) {
        if (not RestaurantLib.hasAccess(restaurants, s.restaurantId, caller)) Runtime.trap("Not authorized");
      };
    };
    ScheduleLib.deleteSchedule(schedules, id)
  };

  public shared ({ caller }) func updateAssignments(scheduleId : Common.ScheduleId, assignments : [Types.Assignment]) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (ScheduleLib.getSchedule(schedules, scheduleId)) {
      case null { return false };
      case (?s) {
        if (not RestaurantLib.hasAccess(restaurants, s.restaurantId, caller)) Runtime.trap("Not authorized");
      };
    };
    ScheduleLib.updateAssignments(schedules, scheduleId, assignments)
  };

  public shared ({ caller }) func publishSchedule(scheduleId : Common.ScheduleId) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (ScheduleLib.getSchedule(schedules, scheduleId)) {
      case null { return false };
      case (?s) {
        if (not RestaurantLib.hasAccess(restaurants, s.restaurantId, caller)) Runtime.trap("Not authorized");
      };
    };
    ScheduleLib.publishSchedule(schedules, scheduleId)
  };

  public query ({ caller }) func getMySchedule(restaurantId : Common.RestaurantId, employeeId : Common.EmployeeId) : async [Types.Schedule] {
    if (caller.isAnonymous()) return [];
    let all = ScheduleLib.getSchedulesForEmployee(schedules, employeeId);
    all.filter(func(s : Types.Schedule) : Bool {
      s.restaurantId == restaurantId and s.status == #Published
    })
  };

  public query ({ caller }) func getAssignedEmployees(scheduleId : Common.ScheduleId) : async [EmployeeTypes.Employee] {
    if (caller.isAnonymous()) return [];
    let ids = ScheduleLib.getAssignedEmployeeIds(schedules, scheduleId);
    EmployeeLib.getEmployeesByIds(employees, ids)
  };
};
