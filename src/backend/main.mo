import Float "mo:core/Float";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";

actor {
  type Expense = {
    id : Nat;
    title : Text;
    amount : Float;
    category : Text;
    date : Text;
    notes : ?Text;
    createdAt : Int;
  };

  module Expense {
    public func compare(a : Expense, b : Expense) : Order.Order {
      b.date.compare(a.date);
    };
  };

  type CategoryTotal = {
    category : Text;
    total : Float;
  };

  var nextId = 1;
  let expenses = Map.empty<Nat, Expense>();

  let sampleExpenses = [
    {
      title = "Grocery shopping";
      amount = 76.50;
      category = "Food";
      date = "2026-01-10";
      notes = ?"Weekly groceries";
    },
    {
      title = "Bus pass";
      amount = 25.00;
      category = "Transport";
      date = "2026-01-05";
      notes = ?"Monthly bus pass";
    },
    {
      title = "Rent";
      amount = 1200.00;
      category = "Housing";
      date = "2026-01-01";
      notes = ?"January rent";
    },
    {
      title = "Doctor visit";
      amount = 85.00;
      category = "Health";
      date = "2026-01-12";
      notes = ?"Checkup";
    },
    {
      title = "Movie night";
      amount = 30.00;
      category = "Entertainment";
      date = "2026-01-15";
      notes = ?"Movie and snacks";
    },
    {
      title = "Clothes shopping";
      amount = 150.00;
      category = "Shopping";
      date = "2026-01-08";
      notes = ?"New shoes and jacket";
    },
    {
      title = "Textbooks";
      amount = 200.00;
      category = "Education";
      date = "2026-01-07";
      notes = ?"Spring semester books";
    },
    {
      title = "Coffee shop";
      amount = 15.75;
      category = "Food";
      date = "2026-01-11";
      notes = ?"Coffee and pastries";
    },
    {
      title = "Online course";
      amount = 99.99;
      category = "Education";
      date = "2026-01-14";
      notes = ?"Programming course";
    },
    {
      title = "Gift";
      amount = 50.00;
      category = "Other";
      date = "2026-01-13";
      notes = ?"Birthday present";
    },
  ];

  // Initialize sample data
  public shared ({ caller }) func initialize() : async () {
    if (expenses.size() > 0) {
      Runtime.trap("Already initialized");
    };

    for (expense in sampleExpenses.values()) {
      let id = nextId;
      nextId += 1;

      let newExpense : Expense = {
        id;
        title = expense.title;
        amount = expense.amount;
        category = expense.category;
        date = expense.date;
        notes = expense.notes;
        createdAt = Time.now();
      };

      expenses.add(id, newExpense);
    };
  };

  public shared ({ caller }) func addExpense(title : Text, amount : Float, category : Text, date : Text, notes : ?Text) : async Nat {
    let id = nextId;
    nextId += 1;

    let newExpense : Expense = {
      id;
      title;
      amount;
      category;
      date;
      notes;
      createdAt = Time.now();
    };

    expenses.add(id, newExpense);
    id;
  };

  public shared ({ caller }) func updateExpense(id : Nat, title : Text, amount : Float, category : Text, date : Text, notes : ?Text) : async () {
    switch (expenses.get(id)) {
      case (null) { Runtime.trap("Expense not found") };
      case (?existing) {
        let updatedExpense : Expense = {
          id;
          title;
          amount;
          category;
          date;
          notes;
          createdAt = existing.createdAt;
        };
        expenses.add(id, updatedExpense);
      };
    };
  };

  public shared ({ caller }) func deleteExpense(id : Nat) : async () {
    switch (expenses.get(id)) {
      case (null) { Runtime.trap("Expense not found") };
      case (?_) {
        expenses.remove(id);
      };
    };
  };

  public query ({ caller }) func getAllExpenses() : async [Expense] {
    expenses.values().toArray().sort();
  };

  public query ({ caller }) func getExpensesByCategory(category : Text) : async [Expense] {
    expenses.values().toArray().filter(
      func(e) { e.category == category }
    ).sort();
  };

  public query ({ caller }) func getTotalSpending() : async Float {
    var total : Float = 0;
    for (expense in expenses.values()) {
      total += expense.amount;
    };
    total;
  };

  public query ({ caller }) func getSpendingBreakdownByCategory() : async [CategoryTotal] {
    let categories = List.fromArray(["Food", "Transport", "Housing", "Health", "Entertainment", "Shopping", "Education", "Other"]);
    let breakdown = List.empty<CategoryTotal>();

    for (category in categories.values()) {
      var categoryTotal : Float = 0;
      for (expense in expenses.values()) {
        if (expense.category == category) {
          categoryTotal += expense.amount;
        };
      };
      breakdown.add({
        category;
        total = categoryTotal;
      });
    };

    breakdown.toArray();
  };

  public query ({ caller }) func getExpensesInDateRange(startDate : Text, endDate : Text) : async [Expense] {
    expenses.values().toArray().filter(
      func(e) { e.date >= startDate and e.date <= endDate }
    ).sort();
  };
};
