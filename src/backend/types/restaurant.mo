import Common "common";

module {
  public type Restaurant = {
    id : Common.RestaurantId;
    name : Text;
    address : Text;
    ownerId : Principal;
    managerIds : [Principal];
    employeeCount : Nat;
    scheduleCount : Nat;
    createdAt : Common.Timestamp;
  };

  public type CreateRestaurantArgs = {
    name : Text;
    address : Text;
  };

  public type UpdateRestaurantArgs = {
    id : Common.RestaurantId;
    name : Text;
    address : Text;
  };

  public type UserRole = {
    #Owner;
    #Manager;
    #Employee;
  };

  public type UserRoleEntry = {
    restaurantId : Common.RestaurantId;
    role : UserRole;
  };
};
