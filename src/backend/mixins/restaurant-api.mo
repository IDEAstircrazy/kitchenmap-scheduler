import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/restaurant";
import Common "../types/common";
import RestaurantLib "../lib/restaurant";

mixin (
  restaurants : List.List<Types.Restaurant>,
  userRoles : Map.Map<Principal, Types.UserRoleEntry>,
  restaurantIdCounter : List.List<Nat>,
) {
  public shared ({ caller }) func createRestaurant(args : Types.CreateRestaurantArgs) : async Types.Restaurant {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    let restaurant = RestaurantLib.createRestaurant(restaurants, restaurantIdCounter, caller, args);
    // Record owner role
    userRoles.add(caller, { restaurantId = restaurant.id; role = #Owner });
    restaurant
  };

  public query func getRestaurant(id : Common.RestaurantId) : async ?Types.Restaurant {
    RestaurantLib.getRestaurant(restaurants, id)
  };

  public query ({ caller }) func listMyRestaurants() : async [Types.Restaurant] {
    if (caller.isAnonymous()) return [];
    let asOwner = RestaurantLib.listRestaurantsByOwner(restaurants, caller);
    let asManager = RestaurantLib.listRestaurantsByManager(restaurants, caller);
    // Merge: owners first, then manager-only entries
    let ownerIds = asOwner.map(func(r : Types.Restaurant) : Common.RestaurantId { r.id });
    let managerOnly = asManager.filter(func(r : Types.Restaurant) : Bool {
      ownerIds.find(func(id : Common.RestaurantId) : Bool { id == r.id }) == null
    });
    asOwner.concat(managerOnly)
  };

  public shared ({ caller }) func updateRestaurant(args : Types.UpdateRestaurantArgs) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    RestaurantLib.updateRestaurant(restaurants, caller, args)
  };

  public shared ({ caller }) func deleteRestaurant(id : Common.RestaurantId) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    RestaurantLib.deleteRestaurant(restaurants, caller, id)
  };

  public shared ({ caller }) func addManager(restaurantId : Common.RestaurantId, manager : Principal) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    let ok = RestaurantLib.addManager(restaurants, caller, restaurantId, manager);
    if (ok) {
      userRoles.add(manager, { restaurantId; role = #Manager });
    };
    ok
  };

  public shared ({ caller }) func removeManager(restaurantId : Common.RestaurantId, manager : Principal) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    RestaurantLib.removeManager(restaurants, caller, restaurantId, manager)
  };

  public shared ({ caller }) func assignRole(restaurantId : Common.RestaurantId, target : Principal, role : Types.UserRole) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    if (not RestaurantLib.isOwner(restaurants, restaurantId, caller)) return false;
    userRoles.add(target, { restaurantId; role });
    true
  };

  public query ({ caller }) func getMyRole(restaurantId : Common.RestaurantId) : async ?Types.UserRoleEntry {
    userRoles.get(caller)
  };

  public query ({ caller }) func getUsersByRestaurant(restaurantId : Common.RestaurantId) : async [(Principal, Types.UserRole)] {
    if (not RestaurantLib.hasAccess(restaurants, restaurantId, caller)) return [];
    RestaurantLib.getUsersByRestaurant(restaurants, restaurantId)
  };
};
