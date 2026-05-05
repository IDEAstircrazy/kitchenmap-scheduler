import Common "common";

module {
  public type Availability = {
    #Available;
    #Pending;
    #Unavailable;
  };

  public type Employee = {
    id : Common.EmployeeId;
    restaurantId : Common.RestaurantId;
    name : Text;
    photoUrl : ?Text;
    role : Text;
    skills : [Text];
    availability : Availability;
    hourlyRate : Float;
    active : Bool;
  };

  public type CreateEmployeeArgs = {
    restaurantId : Common.RestaurantId;
    name : Text;
    photoUrl : ?Text;
    role : Text;
    skills : [Text];
    availability : Availability;
    hourlyRate : Float;
  };

  public type UpdateEmployeeArgs = {
    id : Common.EmployeeId;
    name : Text;
    photoUrl : ?Text;
    role : Text;
    skills : [Text];
    availability : Availability;
    hourlyRate : Float;
    active : Bool;
  };
};
