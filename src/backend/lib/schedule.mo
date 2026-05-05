import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/schedule";
import EmployeeTypes "../types/employee";
import Common "../types/common";

module {
  public func createSchedule(
    schedules : List.List<Types.Schedule>,
    idCounter : List.List<Nat>,
    args : Types.CreateScheduleArgs,
  ) : Types.Schedule {
    let id = idCounter.at(0);
    idCounter.put(0, id + 1);
    let now = Time.now();
    let schedule : Types.Schedule = {
      id;
      restaurantId = args.restaurantId;
      kitchenLayoutId = args.kitchenLayoutId;
      shiftLabel = args.shiftLabel;
      shiftDate = args.shiftDate;
      status = #Draft;
      assignments = [];
      createdAt = now;
      updatedAt = now;
    };
    schedules.add(schedule);
    schedule
  };

  public func getSchedule(
    schedules : List.List<Types.Schedule>,
    id : Common.ScheduleId,
  ) : ?Types.Schedule {
    schedules.find(func(s : Types.Schedule) : Bool { s.id == id })
  };

  public func listSchedulesByRestaurant(
    schedules : List.List<Types.Schedule>,
    restaurantId : Common.RestaurantId,
  ) : [Types.Schedule] {
    schedules.filter(func(s : Types.Schedule) : Bool { s.restaurantId == restaurantId }).toArray()
  };

  public func updateSchedule(
    schedules : List.List<Types.Schedule>,
    args : Types.UpdateScheduleArgs,
  ) : Bool {
    switch (schedules.findIndex(func(s : Types.Schedule) : Bool { s.id == args.id })) {
      case null false;
      case (?idx) {
        let s = schedules.at(idx);
        schedules.put(idx, {
          s with
          shiftLabel = args.shiftLabel;
          shiftDate = args.shiftDate;
          kitchenLayoutId = args.kitchenLayoutId;
          updatedAt = Time.now();
        });
        true
      };
    }
  };

  public func deleteSchedule(
    schedules : List.List<Types.Schedule>,
    id : Common.ScheduleId,
  ) : Bool {
    switch (schedules.findIndex(func(s : Types.Schedule) : Bool { s.id == id })) {
      case null false;
      case (?_) {
        let kept = schedules.filter(func(s : Types.Schedule) : Bool { s.id != id });
        schedules.clear();
        schedules.append(kept);
        true
      };
    }
  };

  public func updateAssignments(
    schedules : List.List<Types.Schedule>,
    scheduleId : Common.ScheduleId,
    assignments : [Types.Assignment],
  ) : Bool {
    switch (schedules.findIndex(func(s : Types.Schedule) : Bool { s.id == scheduleId })) {
      case null false;
      case (?idx) {
        let s = schedules.at(idx);
        schedules.put(idx, { s with assignments; updatedAt = Time.now() });
        true
      };
    }
  };

  public func publishSchedule(
    schedules : List.List<Types.Schedule>,
    scheduleId : Common.ScheduleId,
  ) : Bool {
    switch (schedules.findIndex(func(s : Types.Schedule) : Bool { s.id == scheduleId })) {
      case null false;
      case (?idx) {
        let s = schedules.at(idx);
        schedules.put(idx, { s with status = #Published; updatedAt = Time.now() });
        true
      };
    }
  };

  public func getSchedulesForEmployee(
    schedules : List.List<Types.Schedule>,
    employeeId : Common.EmployeeId,
  ) : [Types.Schedule] {
    schedules.filter(func(s : Types.Schedule) : Bool {
      s.assignments.find(func(a : Types.Assignment) : Bool {
        a.employeeIds.find(func(id : Common.EmployeeId) : Bool { id == employeeId }) != null
      }) != null
    }).toArray()
  };

  public func getAssignedEmployeeIds(
    schedules : List.List<Types.Schedule>,
    scheduleId : Common.ScheduleId,
  ) : [Common.EmployeeId] {
    switch (schedules.find(func(s : Types.Schedule) : Bool { s.id == scheduleId })) {
      case null [];
      case (?s) {
        var ids : [Common.EmployeeId] = [];
        for (a in s.assignments.values()) {
          ids := ids.concat(a.employeeIds);
        };
        ids
      };
    }
  };
};
