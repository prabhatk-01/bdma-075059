# Business Queries and Observations

**Project:** Grocery and Daily Essentials Store – MongoDB Database Management  
**Database:** `retail_assignment1`  
**Tool:** MongoDB Atlas Data Explorer

These seven queries were performed in the order shown below after cleaning the synthetic dataset (20 customers, 15 products and 60 orders). The commands are the mongosh equivalents of the Atlas filters, options and aggregation pipelines. The results are based on the Atlas screenshots and cross-checked against the reconstructed cleaned dataset. The runnable script is [MongoDB_Queries.js](MongoDB_Queries.js). Select the `retail_assignment1` database before running the individual examples in mongosh.

## Query 1 – Filtering: Low stock products

**Business question:** Which products have low stock and may need restocking?

**MongoDB query:**
```javascript
db.products.find({ stock: { $lt: 30 } })
```

**Purpose:** Identify products with stock below 30 units. The limit of 30 units is an assumed threshold for this assignment, not an actual store policy.

**Output:** 7 of 15 products matched (46.67%).

| Product | Stock |
|---|---:|
| Wheat Flour 5 kg | 24 |
| Cooking Oil 1 L | 13 |
| Soap 100 g | 27 |
| Toothpaste 150 g | 23 |
| Dishwash Liquid 500 ml | 21 |
| Pen Pack | 14 |
| Pencil Pack | 13 |

**Observation:** The store manager can review these seven products for restocking. The screenshot shows the result count and the first few records; the full list above was cross-checked with the cleaned JSON.

[Output screenshot 21](../Screenshots/21_Low_Stock_Products.png)

## Query 2 – Sorting products by stock

**Business question:** Which products have the lowest available stock?

**MongoDB query:**
```javascript
db.products.find({}).sort({ stock: 1 })
```

**Purpose:** Arrange products from the lowest stock to the highest stock. A sort value of `1` means ascending order.

**Output:** All 15 products are returned. Cooking Oil 1 L and Pencil Pack both have the lowest stock of 13 units.

**Observation:** These products can be reviewed first for restocking. Demand should also be considered before deciding the purchase quantity.

[Output screenshot 22](../Screenshots/22_Products_Sorted_By_Stock.png)

## Query 3 – Projection: Selected product details

**Business question:** How can the store manager view only product names, prices and available stock?

**MongoDB query:**
```javascript
db.products.find({}, { _id: 0, name: 1, price: 1, stock: 1 })
```

**Purpose:** Display only the required inventory fields. The value `1` includes a field and `_id: 0` hides the MongoDB document ID.

**Output:** All 15 products are returned with only name, price and stock. For example, Rice 5 kg has a price of 350 and stock of 91; Wheat Flour 5 kg has a price of 280 and stock of 24.

**Observation:** The manager can view a simple inventory list without unnecessary fields. Projection does not delete any data.

[Output screenshot 23](../Screenshots/23_Product_Details_Projection.png)

## Query 4 – Counting completed orders

**Business question:** How many orders have been successfully completed?

**MongoDB query:**
```javascript
db.orders.aggregate([
  { $match: { status: "Completed" } },
  { $count: "completed_orders" }
])
```

**Purpose:** Filter completed orders and count them.

**Output:** `completed_orders: 45`.

**Observation:** 45 out of 60 orders were completed, giving a completion rate of 75% at the time represented by the dataset.

[Output screenshot 24](../Screenshots/24_Completed_Orders_Count.png)

## Query 5 – Grouping orders by status

**Business question:** How many orders fall under each order status?

**MongoDB query:**
```javascript
db.orders.aggregate([
  { $group: { _id: "$status", total_orders: { $sum: 1 } } }
])
```

**Purpose:** Group orders by status and count the orders in each group.

**Output:**

| Status | Orders | Share |
|---|---:|---:|
| Completed | 45 | 75.00% |
| Cancelled | 4 | 6.67% |
| Pending | 11 | 18.33% |
| Total | 60 | 100.00% |

**Observation:** The store should review the 11 pending orders and investigate the reasons for the 4 cancelled orders. The dataset does not contain cancellation reasons.

[Output screenshot 25](../Screenshots/25_Orders_Grouped_By_Status.png)

## Query 6 – Customer and order relationship

**Business question:** Which customers have placed the highest number of orders?

**MongoDB query:**
```javascript
db.orders.aggregate([
  { $group: { _id: "$customer_id", total_orders: { $sum: 1 } } },
  { $lookup: {
      from: "customers", localField: "_id",
      foreignField: "customer_id", as: "customer_details"
  } },
  { $project: {
      _id: 0, customer_name: { $first: "$customer_details.name" },
      total_orders: 1
  } },
  { $sort: { total_orders: -1 } },
  { $limit: 5 }
])
```

**Purpose:** Count orders by customer ID and use `$lookup` to retrieve customer names from the customers collection.

**Output:**

| Customer | Total orders |
|---|---:|
| Diya | 6 |
| Ishaan | 5 |
| Rahul | 5 |
| Pooja | 5 |
| Karan | 5 |

**Observation:** Diya placed the highest number of orders. The store can review frequent customers for possible loyalty offers. All order statuses are included, so this does not measure completed purchases alone. Customers with equal counts may appear in a different order on rerun.

[Output screenshot 26](../Screenshots/26_Top_Customers_By_Order_Count.png)

## Query 7 – Product and order relationship

**Business question:** Which five products have the highest sales quantity in completed orders?

**MongoDB query:**
```javascript
db.orders.aggregate([
  { $match: { status: "Completed" } },
  { $unwind: "$items" },
  { $group: {
      _id: "$items.product_id", total_quantity: { $sum: "$items.quantity" }
  } },
  { $lookup: {
      from: "products", localField: "_id",
      foreignField: "product_id", as: "product_details"
  } },
  { $project: {
      _id: 0, product_name: { $first: "$product_details.name" },
      total_quantity: 1
  } },
  { $sort: { total_quantity: -1, product_name: 1 } },
  { $limit: 5 }
])
```

**Purpose:** Select completed orders, separate embedded items with `$unwind`, sum quantities by product ID and retrieve product names with `$lookup`.

**Output:**

| Product | Units sold |
|---|---:|
| Cooking Oil 1 L | 21 |
| Tea 250 g | 20 |
| Floor Cleaner 1 L | 19 |
| Wheat Flour 5 kg | 19 |
| Dishwash Liquid 500 ml | 16 |

**Observation:** Cooking Oil 1 L has the highest completed-order sales quantity (21 units), and only 13 units are listed in stock (Query 2). The manager should review its restocking needs. Sugar 1 kg also has 16 units sold in the cleaned data, but the alphabetical tie-break places Dishwash Liquid in the top five. This query measures units sold, not sales revenue.

[Output screenshot 27](../Screenshots/27_Top_Selling_Products.png)

## Final notes

The final customer and product uniqueness checks were performed after the seven business queries (screenshots 28 and 29). They are described in the [Data Cleaning Log](../Documentation/Data_Cleaning_Log.md). These findings are for a simulated store; actual purchasing decisions require real demand, supplier lead times and stock information.
