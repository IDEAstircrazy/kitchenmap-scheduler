import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Types "../types/restaurant";
import Common "../types/common";

module {
  // Returns true if caller is owner or manager of the given restaurant
  public func hasAccess(
    restaurants : List.List<Types.Restaurant>,
    restaurantId : Common.RestaurantId,
    caller : Principal,
  ) : Bool {
    switch (restaurants.find(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null false;
      case (?r) {
        Principal.equal(r.ownerId, caller) or
        r.managerIds.find(func(m : Principal) : Bool { Principal.equal(m, caller) }) != null
      };
    }
  };

  public func isOwner(
    restaurants : List.List<Types.Restaurant>,
    restaurantId : Common.RestaurantId,
    caller : Principal,
  ) : Bool {
    switch (restaurants.find(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null false;
      case (?r) Principal.equal(r.ownerId, caller);
    }
  };

  public func createRestaurant(
    restaurants : List.List<Types.Restaurant>,
    idCounter : List.List<Nat>,
    caller : Principal,
    args : Types.CreateRestaurantArgs,
  ) : Types.Restaurant {
    let id = idCounter.at(0);
    idCounter.put(0, id + 1);
    let restaurant : Types.Restaurant = {
      id;
      name = args.name;
      address = args.address;
      ownerId = caller;
      managerIds = [];
      employeeCount = 0;
      scheduleCount = 0;
      createdAt = Time.now();
    };
    restaurants.add(restaurant);
    restaurant
  };

  public func getRestaurant(
    restaurants : List.List<Types.Restaurant>,
    id : Common.RestaurantId,
  ) : ?Types.Restaurant {
    restaurants.find(func(r : Types.Restaurant) : Bool { r.id == id })
  };

  public func listRestaurantsByOwner(
    restaurants : List.List<Types.Restaurant>,
    owner : Principal,
  ) : [Types.Restaurant] {
    restaurants.filter(func(r : Types.Restaurant) : Bool { Principal.equal(r.ownerId, owner) }).toArray()
  };

  public func listRestaurantsByManager(
    restaurants : List.List<Types.Restaurant>,
    manager : Principal,
  ) : [Types.Restaurant] {
    restaurants.filter(func(r : Types.Restaurant) : Bool {
      r.managerIds.find(func(m : Principal) : Bool { Principal.equal(m, manager) }) != null
    }).toArray()
  };

  public func updateRestaurant(
    restaurants : List.List<Types.Restaurant>,
    caller : Principal,
    args : Types.UpdateRestaurantArgs,
  ) : Bool {
    switch (restaurants.findIndex(func(r : Types.Restaurant) : Bool { r.id == args.id })) {
      case null false;
      case (?idx) {
        let r = restaurants.at(idx);
        if (not Principal.equal(r.ownerId, caller)) return false;
        restaurants.put(idx, { r with name = args.name; address = args.address });
        true
      };
    }
  };

  public func deleteRestaurant(
    restaurants : List.List<Types.Restaurant>,
    caller : Principal,
    id : Common.RestaurantId,
  ) : Bool {
    switch (restaurants.findIndex(func(r : Types.Restaurant) : Bool { r.id == id })) {
      case null false;
      case (?idx) {
        let r = restaurants.at(idx);
        if (not Principal.equal(r.ownerId, caller)) return false;
        // Remove by replacing with last and truncating; use filter instead
        let kept = restaurants.filter(func(r2 : Types.Restaurant) : Bool { r2.id != id });
        restaurants.clear();
        restaurants.append(kept);
        true
      };
    }
  };

  public func addManager(
    restaurants : List.List<Types.Restaurant>,
    caller : Principal,
    restaurantId : Common.RestaurantId,
    manager : Principal,
  ) : Bool {
    switch (restaurants.findIndex(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null false;
      case (?idx) {
        let r = restaurants.at(idx);
        if (not Principal.equal(r.ownerId, caller)) return false;
        if (r.managerIds.find(func(m : Principal) : Bool { Principal.equal(m, manager) }) != null) return true;
        restaurants.put(idx, { r with managerIds = r.managerIds.concat([manager]) });
        true
      };
    }
  };

  public func removeManager(
    restaurants : List.List<Types.Restaurant>,
    caller : Principal,
    restaurantId : Common.RestaurantId,
    manager : Principal,
  ) : Bool {
    switch (restaurants.findIndex(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null false;
      case (?idx) {
        let r = restaurants.at(idx);
        if (not Principal.equal(r.ownerId, caller)) return false;
        restaurants.put(idx, {
          r with managerIds = r.managerIds.filter(func(m : Principal) : Bool { not Principal.equal(m, manager) })
        });
        true
      };
    }
  };

  public func incrementEmployeeCount(
    restaurants : List.List<Types.Restaurant>,
    restaurantId : Common.RestaurantId,
  ) {
    switch (restaurants.findIndex(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null ();
      case (?idx) {
        let r = restaurants.at(idx);
        restaurants.put(idx, { r with employeeCount = r.employeeCount + 1 });
      };
    }
  };

  public func decrementEmployeeCount(
    restaurants : List.List<Types.Restaurant>,
    restaurantId : Common.RestaurantId,
  ) {
    switch (restaurants.findIndex(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null ();
      case (?idx) {
        let r = restaurants.at(idx);
        let newCount = if (r.employeeCount > 0) r.employeeCount - 1 else 0;
        restaurants.put(idx, { r with employeeCount = newCount });
      };
    }
  };

  public func incrementScheduleCount(
    restaurants : List.List<Types.Restaurant>,
    restaurantId : Common.RestaurantId,
  ) {
    switch (restaurants.findIndex(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null ();
      case (?idx) {
        let r = restaurants.at(idx);
        restaurants.put(idx, { r with scheduleCount = r.scheduleCount + 1 });
      };
    }
  };

  public func getUserRole(
    restaurants : List.List<Types.Restaurant>,
    restaurantId : Common.RestaurantId,
    caller : Principal,
  ) : ?Types.UserRole {
    switch (restaurants.find(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null null;
      case (?r) {
        if (Principal.equal(r.ownerId, caller)) return ?#Owner;
        if (r.managerIds.find(func(m : Principal) : Bool { Principal.equal(m, caller) }) != null) return ?#Manager;
        null
      };
    }
  };

  public func getUsersByRestaurant(
    restaurants : List.List<Types.Restaurant>,
    restaurantId : Common.RestaurantId,
  ) : [(Principal, Types.UserRole)] {
    switch (restaurants.find(func(r : Types.Restaurant) : Bool { r.id == restaurantId })) {
      case null [];
      case (?r) {
        let owners : [(Principal, Types.UserRole)] = [(r.ownerId, #Owner)];
        let managers : [(Principal, Types.UserRole)] = r.managerIds.map<Principal, (Principal, Types.UserRole)>(
          func(m) { (m, #Manager) }
        );
        owners.concat(managers)
      };
    }
  };
};
