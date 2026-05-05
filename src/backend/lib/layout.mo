import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/layout";
import Common "../types/common";

module {
  public func createLayout(
    layouts : List.List<Types.KitchenLayout>,
    idCounter : List.List<Nat>,
    args : Types.CreateLayoutArgs,
  ) : Types.KitchenLayout {
    let id = idCounter.at(0);
    idCounter.put(0, id + 1);
    let now = Time.now();
    let layout : Types.KitchenLayout = {
      id;
      restaurantId = args.restaurantId;
      name = args.name;
      backgroundImageUrl = args.backgroundImageUrl;
      stations = args.stations;
      createdAt = now;
      updatedAt = now;
    };
    layouts.add(layout);
    layout
  };

  public func getLayout(
    layouts : List.List<Types.KitchenLayout>,
    id : Common.LayoutId,
  ) : ?Types.KitchenLayout {
    layouts.find(func(l : Types.KitchenLayout) : Bool { l.id == id })
  };

  public func listLayoutsByRestaurant(
    layouts : List.List<Types.KitchenLayout>,
    restaurantId : Common.RestaurantId,
  ) : [Types.KitchenLayout] {
    layouts.filter(func(l : Types.KitchenLayout) : Bool { l.restaurantId == restaurantId }).toArray()
  };

  public func updateLayout(
    layouts : List.List<Types.KitchenLayout>,
    args : Types.UpdateLayoutArgs,
  ) : Bool {
    switch (layouts.findIndex(func(l : Types.KitchenLayout) : Bool { l.id == args.id })) {
      case null false;
      case (?idx) {
        let l = layouts.at(idx);
        layouts.put(idx, {
          l with
          name = args.name;
          backgroundImageUrl = args.backgroundImageUrl;
          stations = args.stations;
          updatedAt = Time.now();
        });
        true
      };
    }
  };

  public func deleteLayout(
    layouts : List.List<Types.KitchenLayout>,
    id : Common.LayoutId,
  ) : Bool {
    switch (layouts.findIndex(func(l : Types.KitchenLayout) : Bool { l.id == id })) {
      case null false;
      case (?_) {
        let kept = layouts.filter(func(l : Types.KitchenLayout) : Bool { l.id != id });
        layouts.clear();
        layouts.append(kept);
        true
      };
    }
  };
};
