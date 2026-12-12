// DBMS Assignment 2 | Blinkit Delivery Operations
// Run with mongosh while connected to the intended MongoDB Atlas cluster.
// Example: mongosh <connection-string> --file MongoDB_Queries_Assignment2.js
// All queries are read-only. No records are inserted, updated or deleted.
// Query order follows screenshots 05–23. Three original Find filters are
// represented as $match pipelines, as saved in Atlas My Queries.
// $hour and $dateToString use MongoDB's default UTC; source timezone is unconfirmed.

const assignmentDB = db.getSiblingDB("blinkit_delivery_assignment2");

function runPipeline(name, collection, pipeline) {
  print("\n" + name + " | " + collection);
  printjson(assignmentDB.getCollection(collection).aggregate(pipeline).toArray());
}

// SECTION A: DATA VALIDATION (10 queries)

// SS 05: Identify repeated order IDs in the orders collection.
runPipeline("05 Duplicate_Orders_Check", "orders", [
  { $group: { _id: "$order_id", count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]);

// SS 06: Identify repeated order IDs in the delivery collection.
runPipeline("06 Duplicate_Delivery_Check", "delivery_performance", [
  { $group: { _id: "$order_id", count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]);

// SS 07: Check essential delivery fields for null, missing or empty values.
// Original Atlas Find filter is the object inside $match.
runPipeline("07 Delivery_Missing_Values_Check", "delivery_performance", [
  { $match: { $or: [
    { order_id: { $in: [null, ""] } },
    { delivery_partner_id: { $in: [null, ""] } },
    { promised_time: { $in: [null, ""] } },
    { actual_time: { $in: [null, ""] } },
    { delivery_time_minutes: { $in: [null, ""] } },
    { distance_km: { $in: [null, ""] } },
    { delivery_status: { $in: [null, ""] } }
  ] } }
]);

// SS 08: Check all ten order fields for null, missing or empty values.
runPipeline("08 Orders_Missing_Values_Check", "orders", [
  { $match: { $or: [
    { order_id: { $in: [null, ""] } },
    { customer_id: { $in: [null, ""] } },
    { order_date: { $in: [null, ""] } },
    { promised_delivery_time: { $in: [null, ""] } },
    { actual_delivery_time: { $in: [null, ""] } },
    { delivery_status: { $in: [null, ""] } },
    { order_total: { $in: [null, ""] } },
    { payment_method: { $in: [null, ""] } },
    { delivery_partner_id: { $in: [null, ""] } },
    { store_id: { $in: [null, ""] } }
  ] } }
]);

// SS 09: Identify positive time differences classified as On Time.
runPipeline("09 Delivery_Status_Consistency_Check", "delivery_performance", [
  { $match: { delivery_status: "On Time", delivery_time_minutes: { $gt: 0 } } }
]);

// SS 10: Examine observed delay ranges by recorded status.
runPipeline("10 Delivery_Status_Classification_Validation", "delivery_performance", [
  { $group: {
    _id: "$delivery_status", total_deliveries: { $sum: 1 },
    minimum_minutes: { $min: "$delivery_time_minutes" },
    maximum_minutes: { $max: "$delivery_time_minutes" }
  } }
]);

// SS 11: Check completeness of delay reasons separately by status.
runPipeline("11 Missing_Delivery_Reasons_Check", "delivery_performance", [
  { $group: {
    _id: "$delivery_status", total_deliveries: { $sum: 1 },
    missing_reasons: { $sum: { $cond: [
      { $eq: [{ $ifNull: ["$reasons_if_delayed", ""] }, ""] }, 1, 0
    ] } }
  } }
]);

// SS 12: Verify that delivery_time_minutes is actual minus promised time.
runPipeline("12 Delivery_Time_Accuracy_Check", "delivery_performance", [
  { $group: {
    _id: null, total_records: { $sum: 1 },
    incorrect_time_records: { $sum: { $cond: [
      { $ne: [
        { $divide: [{ $subtract: ["$actual_time", "$promised_time"] }, 60000] },
        "$delivery_time_minutes"
      ] }, 1, 0
    ] } }
  } }
]);

// SS 13: Check that each delivery has at least one matching order.
runPipeline("13 Order_Delivery_Relationship_Validation", "delivery_performance", [
  { $lookup: { from: "orders", localField: "order_id", foreignField: "order_id", as: "order_details" } },
  { $group: {
    _id: null, total_deliveries: { $sum: 1 },
    matched_orders: { $sum: { $cond: [{ $gt: [{ $size: "$order_details" }, 0] }, 1, 0] } },
    unmatched_orders: { $sum: { $cond: [{ $eq: [{ $size: "$order_details" }, 0] }, 1, 0] } }
  } }
]);

// SS 14: Check nonpositive distances and delivery before order placement.
runPipeline("14 Distance_and_Duration_Validation", "delivery_performance", [
  { $lookup: { from: "orders", localField: "order_id", foreignField: "order_id", as: "order_details" } },
  { $unwind: "$order_details" },
  { $group: {
    _id: null, total_records: { $sum: 1 },
    invalid_distance: { $sum: { $cond: [{ $lte: ["$distance_km", 0] }, 1, 0] } },
    invalid_delivery_duration: { $sum: { $cond: [{ $lt: ["$actual_time", "$order_details.order_date"] }, 1, 0] } }
  } }
]);

// SECTION B: BUSINESS PROBLEM 1 — DELIVERY CAPACITY PLANNING (5 queries)

// SS 15: Identify clock-hour categories with the most orders.
runPipeline("15 BP1_Hour_Wise_Order_Demand", "orders", [
  { $group: { _id: { $hour: "$order_date" }, total_orders: { $sum: 1 } } },
  { $project: { _id: 0, order_hour: "$_id", total_orders: 1 } },
  { $sort: { total_orders: -1 } }
]);

// SS 16: Identify clock-hour categories with high recorded delay rates.
runPipeline("16 BP1_Hour_Wise_Delivery_Delay_Analysis", "orders", [
  { $group: {
    _id: { $hour: "$order_date" }, total_orders: { $sum: 1 },
    delayed_orders: { $sum: { $cond: [
      { $in: ["$delivery_status", ["Slightly Delayed", "Significantly Delayed"]] }, 1, 0
    ] } }
  } },
  { $project: {
    _id: 0, order_hour: "$_id", total_orders: 1, delayed_orders: 1,
    delay_percentage: { $round: [{ $multiply: [{ $divide: ["$delayed_orders", "$total_orders"] }, 100] }, 2] }
  } },
  { $sort: { delay_percentage: -1 } }
]);

// SS 17: Compare daily demand groups (analyst-defined thresholds).
runPipeline("17 BP1_Daily_Workload_vs_Delivery_Delays", "orders", [
  { $group: {
    _id: { $dateToString: { format: "%Y-%m-%d", date: "$order_date" } },
    daily_orders: { $sum: 1 },
    delayed_orders: { $sum: { $cond: [
      { $in: ["$delivery_status", ["Slightly Delayed", "Significantly Delayed"]] }, 1, 0
    ] } }
  } },
  { $group: {
    _id: { $switch: { branches: [
      { case: { $lte: ["$daily_orders", 5] }, then: "Low Demand" },
      { case: { $lte: ["$daily_orders", 10] }, then: "Medium Demand" }
    ], default: "High Demand" } },
    total_days: { $sum: 1 }, total_orders: { $sum: "$daily_orders" }, delayed_orders: { $sum: "$delayed_orders" }
  } },
  { $addFields: { delay_percentage: { $round: [{ $multiply: [{ $divide: ["$delayed_orders", "$total_orders"] }, 100] }, 2] } } },
  { $sort: { delay_percentage: -1 } }
]);

// SS 18: Identify recorded reasons and mean delay among delayed orders.
runPipeline("18 BP1_Delivery_Delay_Reasons_Analysis", "delivery_performance", [
  { $match: { delivery_status: { $in: ["Slightly Delayed", "Significantly Delayed"] } } },
  { $group: { _id: "$reasons_if_delayed", delayed_orders: { $sum: 1 }, average_delay_minutes: { $avg: "$delivery_time_minutes" } } },
  { $project: { _id: 0, delay_reason: "$_id", delayed_orders: 1, average_delay_minutes: { $round: ["$average_delay_minutes", 2] } } },
  { $sort: { delayed_orders: -1 } }
]);

// SS 19: Priority hours with >=209 orders and >30.60% delayed.
// Thresholds are based on 5000/24 and the dataset-wide delay rate, not official policy.
runPipeline("19 BP1_Priority_Hours_for_Capacity_Planning", "orders", [
  { $group: {
    _id: { $hour: "$order_date" }, total_orders: { $sum: 1 },
    delayed_orders: { $sum: { $cond: [
      { $in: ["$delivery_status", ["Slightly Delayed", "Significantly Delayed"]] }, 1, 0
    ] } }
  } },
  { $addFields: { delay_percentage: { $multiply: [{ $divide: ["$delayed_orders", "$total_orders"] }, 100] } } },
  { $match: { total_orders: { $gte: 209 }, delay_percentage: { $gt: 30.60 } } },
  { $project: { _id: 0, order_hour: "$_id", total_orders: 1, delayed_orders: 1, delay_percentage: { $round: ["$delay_percentage", 2] } } },
  { $sort: { delayed_orders: -1 } }
]);

// SECTION C: BUSINESS PROBLEM 2 — DISTANCE AND DELIVERY PERFORMANCE (4 queries)
// Distance bands are analyst-defined: <=2 km, >2 to <=4 km, >4 km.

// SS 20: Compare delay rates by distance band.
runPipeline("20 BP2_Distance_Wise_Delivery_Performance", "delivery_performance", [
  { $group: {
    _id: { $switch: { branches: [
      { case: { $lte: ["$distance_km", 2] }, then: "Short Distance" },
      { case: { $lte: ["$distance_km", 4] }, then: "Medium Distance" }
    ], default: "Long Distance" } },
    total_deliveries: { $sum: 1 },
    delayed_orders: { $sum: { $cond: [{ $gt: ["$delivery_time_minutes", 5] }, 1, 0] } }
  } },
  { $addFields: { delay_percentage: { $round: [{ $multiply: [{ $divide: ["$delayed_orders", "$total_deliveries"] }, 100] }, 2] } } },
  { $sort: { delay_percentage: -1 } }
]);

// SS 21: Compare mean and maximum delay among delayed deliveries only.
runPipeline("21 BP2_Distance_Wise_Average_Delay", "delivery_performance", [
  { $match: { delivery_time_minutes: { $gt: 5 } } },
  { $group: {
    _id: { $switch: { branches: [
      { case: { $lte: ["$distance_km", 2] }, then: "Short Distance" },
      { case: { $lte: ["$distance_km", 4] }, then: "Medium Distance" }
    ], default: "Long Distance" } },
    delayed_orders: { $sum: 1 }, average_delay_minutes: { $avg: "$delivery_time_minutes" }, maximum_delay_minutes: { $max: "$delivery_time_minutes" }
  } },
  { $addFields: { average_delay_minutes: { $round: ["$average_delay_minutes", 2] } } },
  { $sort: { average_delay_minutes: -1 } }
]);

// SS 22: Compare actual order-to-delivery durations, not promised-time deviations.
runPipeline("22 BP2_Distance_Wise_Actual_Delivery_Duration", "delivery_performance", [
  { $lookup: { from: "orders", localField: "order_id", foreignField: "order_id", as: "order_details" } },
  { $unwind: "$order_details" },
  { $addFields: { actual_duration: { $divide: [{ $subtract: ["$actual_time", "$order_details.order_date"] }, 60000] } } },
  { $group: {
    _id: { $switch: { branches: [
      { case: { $lte: ["$distance_km", 2] }, then: "Short Distance" },
      { case: { $lte: ["$distance_km", 4] }, then: "Medium Distance" }
    ], default: "Long Distance" } },
    total_deliveries: { $sum: 1 }, average_delivery_duration: { $avg: "$actual_duration" }
  } },
  { $addFields: { average_delivery_duration: { $round: ["$average_delivery_duration", 2] } } },
  { $sort: { average_delivery_duration: -1 } }
]);

// SS 23: Compare rates of delivery more than 15 minutes after promised time.
runPipeline("23 BP2_Distance_Wise_Significant_Delays", "delivery_performance", [
  { $group: {
    _id: { $switch: { branches: [
      { case: { $lte: ["$distance_km", 2] }, then: "Short Distance" },
      { case: { $lte: ["$distance_km", 4] }, then: "Medium Distance" }
    ], default: "Long Distance" } },
    total_deliveries: { $sum: 1 }, significantly_delayed: { $sum: { $cond: [{ $gt: ["$delivery_time_minutes", 15] }, 1, 0] } }
  } },
  { $addFields: { significant_delay_percentage: { $round: [{ $multiply: [{ $divide: ["$significantly_delayed", "$total_deliveries"] }, 100] }, 2] } } },
  { $sort: { significant_delay_percentage: -1 } }
]);
