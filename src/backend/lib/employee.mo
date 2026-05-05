import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/employee";
import Common "../types/common";

module {
  public func createEmployee(
    employees : List.List<Types.Employee>,
    idCounter : List.List<Nat>,
    args : Types.CreateEmployeeArgs,
  ) : Types.Employee {
    let id = idCounter.at(0);
    idCounter.put(0, id + 1);
    let employee : Types.Employee = {
      id;
      restaurantId = args.restaurantId;
      name = args.name;
      photoUrl = args.photoUrl;
      role = args.role;
      skills = args.skills;
      availability = args.availability;
      hourlyRate = args.hourlyRate;
      active = true;
    };
    employees.add(employee);
    employee
  };

  public func getEmployee(
    employees : List.List<Types.Employee>,
    id : Common.EmployeeId,
  ) : ?Types.Employee {
    employees.find(func(e : Types.Employee) : Bool { e.id == id })
  };

  public func listEmployeesByRestaurant(
    employees : List.List<Types.Employee>,
    restaurantId : Common.RestaurantId,
  ) : [Types.Employee] {
    employees.filter(func(e : Types.Employee) : Bool { e.restaurantId == restaurantId and e.active }).toArray()
  };

  public func updateEmployee(
    employees : List.List<Types.Employee>,
    args : Types.UpdateEmployeeArgs,
  ) : Bool {
    switch (employees.findIndex(func(e : Types.Employee) : Bool { e.id == args.id })) {
      case null false;
      case (?idx) {
        let e = employees.at(idx);
        employees.put(idx, {
          e with
          name = args.name;
          photoUrl = args.photoUrl;
          role = args.role;
          skills = args.skills;
          availability = args.availability;
          hourlyRate = args.hourlyRate;
          active = args.active;
        });
        true
      };
    }
  };

  public func deleteEmployee(
    employees : List.List<Types.Employee>,
    id : Common.EmployeeId,
  ) : Bool {
    switch (employees.findIndex(func(e : Types.Employee) : Bool { e.id == id })) {
      case null false;
      case (?_) {
        let kept = employees.filter(func(e : Types.Employee) : Bool { e.id != id });
        employees.clear();
        employees.append(kept);
        true
      };
    }
  };

  public func getEmployeesByIds(
    employees : List.List<Types.Employee>,
    ids : [Common.EmployeeId],
  ) : [Types.Employee] {
    employees.filter(func(e : Types.Employee) : Bool {
      ids.find(func(id : Common.EmployeeId) : Bool { id == e.id }) != null
    }).toArray()
  };
};
