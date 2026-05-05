import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/layout";
import RestaurantTypes "../types/restaurant";
import Common "../types/common";
import LayoutLib "../lib/layout";
import RestaurantLib "../lib/restaurant";

mixin (
  layouts : List.List<Types.KitchenLayout>,
  restaurants : List.List<RestaurantTypes.Restaurant>,
  layoutIdCounter : List.List<Nat>,
) {
  public shared ({ caller }) func createLayout(args : Types.CreateLayoutArgs) : async Types.KitchenLayout {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    if (not RestaurantLib.hasAccess(restaurants, args.restaurantId, caller)) Runtime.trap("Not authorized");
    LayoutLib.createLayout(layouts, layoutIdCounter, args)
  };

  public query func getLayout(id : Common.LayoutId) : async ?Types.KitchenLayout {
    LayoutLib.getLayout(layouts, id)
  };

  public query ({ caller }) func listLayouts(restaurantId : Common.RestaurantId) : async [Types.KitchenLayout] {
    if (caller.isAnonymous()) return [];
    LayoutLib.listLayoutsByRestaurant(layouts, restaurantId)
  };

  public shared ({ caller }) func updateLayout(args : Types.UpdateLayoutArgs) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (LayoutLib.getLayout(layouts, args.id)) {
      case null { return false };
      case (?layout) {
        if (not RestaurantLib.hasAccess(restaurants, layout.restaurantId, caller)) Runtime.trap("Not authorized");
      };
    };
    LayoutLib.updateLayout(layouts, args)
  };

  public shared ({ caller }) func deleteLayout(id : Common.LayoutId) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    switch (LayoutLib.getLayout(layouts, id)) {
      case null { return false };
      case (?layout) {
        if (not RestaurantLib.hasAccess(restaurants, layout.restaurantId, caller)) Runtime.trap("Not authorized");
      };
    };
    LayoutLib.deleteLayout(layouts, id)
  };
};
