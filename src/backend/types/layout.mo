import Common "common";

module {
  public type Station = {
    id : Common.StationId;
    stationLabel : Text;
    stationType : Text;
    x : Float;
    y : Float;
    width : Float;
    height : Float;
    icon : Text;
  };

  public type KitchenLayout = {
    id : Common.LayoutId;
    restaurantId : Common.RestaurantId;
    name : Text;
    backgroundImageUrl : ?Text;
    stations : [Station];
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type CreateLayoutArgs = {
    restaurantId : Common.RestaurantId;
    name : Text;
    backgroundImageUrl : ?Text;
    stations : [Station];
  };

  public type UpdateLayoutArgs = {
    id : Common.LayoutId;
    name : Text;
    backgroundImageUrl : ?Text;
    stations : [Station];
  };
};
