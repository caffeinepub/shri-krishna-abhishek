import List "mo:core/List";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";

actor {
  type OfferingType = {
    #dugdha; // Milk
    #madhu; // Honey
    #ghrita; // Ghee
    #pushpa; // Flowers
    #dadhi; // Curd
    #jal; // Sacred Water
  };

  type OfferingCount = {
    offeringType : OfferingType;
    count : Nat;
  };

  var dugdhaCount = 0;
  var madhuCount = 0;
  var ghritaCount = 0;
  var pushpaCount = 0;
  var dadhiCount = 0;
  var jalCount = 0;
  var totalCount = 0;

  var prayers = List.empty<Text>();

  public shared ({ caller }) func makeOffering(offering : OfferingType) : async () {
    switch (offering) {
      case (#dugdha) { dugdhaCount += 1 };
      case (#madhu) { madhuCount += 1 };
      case (#ghrita) { ghritaCount += 1 };
      case (#pushpa) { pushpaCount += 1 };
      case (#dadhi) { dadhiCount += 1 };
      case (#jal) { jalCount += 1 };
    };
    totalCount += 1;
  };

  public query ({ caller }) func getAllOfferingCounts() : async [OfferingCount] {
    [
      { offeringType = #dugdha; count = dugdhaCount },
      { offeringType = #madhu; count = madhuCount },
      { offeringType = #ghrita; count = ghritaCount },
      { offeringType = #pushpa; count = pushpaCount },
      { offeringType = #dadhi; count = dadhiCount },
      { offeringType = #jal; count = jalCount },
    ];
  };

  public query ({ caller }) func getTotalCount() : async Nat {
    totalCount;
  };

  public shared ({ caller }) func submitPrayer(prayer : Text) : async () {
    if (prayer.size() > 500) {
      Runtime.trap("Prayer too long (max 500 chars)");
    };

    prayers.add(prayer);

    while (prayers.size() > 20) {
      // Keep only last 20 prayers
      ignore prayers.removeLast();
    };
  };

  public query ({ caller }) func getRecentPrayers() : async [Text] {
    prayers.toArray();
  };
};
