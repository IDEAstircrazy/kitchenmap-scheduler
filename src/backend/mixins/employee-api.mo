import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/employee";
import RestaurantTypes "../types/restaurant";
import Common "../types/common";
import EmployeeLib "../lib/employee";
import RestaurantLib "../lib/restaurant";

mixin (
  employees : List.List<Types.Employee>,
  restaurants : List.List<RestaurantTypes.Restaurant>,
  employeeIdCounter : List.List<Nat>,
) {
  public shared ({ caller }) func createEmployee(args : Types.CreateEmployeeArgs) : async Types.Employee {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    if (not RestaurantLib.hasAccess(restaurants, args.restaurantId, caller)) Runtime.trap("Not authorized");
    let emp = EmployeeLib.createEmployee(employees, employeeIdCounter, args);
    RestaurantLib.incrementEmployeeCount(restaurants, args.restaurantId);
    emp
  };

  public query func getEmployee(id : Common.EmployeeId) : async ?Types.Employee {
    EmployeeLib.getEmployee(employees, id)
  };

  public query ({ caller }) func listEmployees(restaurantId : Common.RestaurantId) : async [Types.Employee] {
    if (caller.isAnonymous()) return [];
    EmployeeLib.listEmployeesByRestaurant(employees, restaurantId)
  };

  public shared ({ caller }) func updateEmployee(args : Types.UpdateEmployeeArgs) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (EmployeeLib.getEmployee(employees, args.id)) {
      case null { return false };
      case (?emp) {
        if (not RestaurantLib.hasAccess(restaurants, emp.restaurantId, caller)) Runtime.trap("Not authorized");
      };
    };
    EmployeeLib.updateEmployee(employees, args)
  };

  public shared ({ caller }) func deleteEmployee(id : Common.EmployeeId) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (EmployeeLib.getEmployee(employees, id)) {
      case null { return false };
      case (?emp) {
        if (not RestaurantLib.hasAccess(restaurants, emp.restaurantId, caller)) Runtime.trap("Not authorized");
        let ok = EmployeeLib.deleteEmployee(employees, id);
        if (ok) RestaurantLib.decrementEmployeeCount(restaurants, emp.restaurantId);
        ok
      };
    }
  };
};
