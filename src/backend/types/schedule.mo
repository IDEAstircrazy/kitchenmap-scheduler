import Common "common";

module {
  public type ScheduleStatus = {
    #Draft;
    #Published;
  };

  public type Assignment = {
    stationId : Common.StationId;
    employeeIds : [Common.EmployeeId];
  };

  public type Schedule = {
    id : Common.ScheduleId;
    restaurantId : Common.RestaurantId;
    kitchenLayoutId : Common.LayoutId;
    shiftLabel : Text;
    shiftDate : Text;
    status : ScheduleStatus;
    assignments : [Assignment];
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type CreateScheduleArgs = {
    restaurantId : Common.RestaurantId;
    kitchenLayoutId : Common.LayoutId;
    shiftLabel : Text;
    shiftDate : Text;
  };

  public type UpdateScheduleArgs = {
    id : Common.ScheduleId;
    shiftLabel : Text;
    shiftDate : Text;
    kitchenLayoutId : Common.LayoutId;
  };
};
