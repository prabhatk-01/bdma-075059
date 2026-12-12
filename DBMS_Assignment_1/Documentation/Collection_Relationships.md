# Collection Relationships

**Project:** Grocery and Daily Essentials Store – MongoDB Database Management  
**Database:** `retail_assignment1`

## 1. Database structure

The database has three collections. The data is synthetic and was created for this assignment.

| Collection | Cleaned records | Business identifier | Purpose |
|---|---:|---|---|
| `customers` | 20 | `customer_id` | Stores customer details |
| `products` | 15 | `product_id` | Stores product details and stock |
| `orders` | 60 | `order_id` | Stores orders and their purchased items |

```mermaid
erDiagram
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : referenced_by
    CUSTOMERS {
        string customer_id PK
        string name
        string city
    }
    PRODUCTS {
        string product_id PK
        string name
        string category
        int price
        int stock
    }
    ORDERS {
        string order_id PK
        string customer_id FK
        date order_date
        string status
        array items
    }
    ORDER_ITEMS {
        string product_id FK
        int quantity
        int unit_price
    }
```

`ORDER_ITEMS` in the diagram represents embedded objects inside the `orders.items` array, not a fourth collection. PK and FK are logical business identifiers and references; MongoDB uses its own `_id` as the document primary key. These relationships are not automatically enforced by MongoDB.

## 2. Customers and orders (one-to-many)

One customer can place multiple orders, but each order belongs to one customer. The `customer_id` field in `orders` refers to the matching `customer_id` in `customers`.

**Example:** Order `O001` belongs to customer `C020`.

This relationship helps the store identify frequent customers and view customer order history. Customer details are stored once in the customers collection instead of being repeated in every order.

## 3. Products and orders (many-to-many)

An order can contain multiple products, and the same product can appear in different orders. Each order contains an embedded `items` array, with a `product_id`, `quantity` and `unit_price` for every item. The `items.product_id` field refers to `products.product_id`.

**Example:** Order `O001` contains two units of product `P004` at a unit price of 125.

This relationship helps the store identify popular products and plan inventory. The unit price is stored in the order item so the recorded purchase price is retained even if the listed product price changes later.

## 4. Relationship validation

The following pipelines were used in MongoDB Atlas to check for unmatched references.

### Customer reference check

```javascript
db.orders.aggregate([
  {
    $lookup: {
      from: "customers",
      localField: "customer_id",
      foreignField: "customer_id",
      as: "customer_details"
    }
  },
  { $match: { customer_details: { $size: 0 } } }
]);
```

**Result:** No unmatched customer references were found. All 60 orders refer to existing customers.

[Customer relationship validation screenshot](../Screenshots/19_Customer_Relationship_Validation.png)

### Product reference check

```javascript
db.orders.aggregate([
  { $unwind: "$items" },
  {
    $lookup: {
      from: "products",
      localField: "items.product_id",
      foreignField: "product_id",
      as: "product_details"
    }
  },
  { $match: { product_details: { $size: 0 } } }
]);
```

**Result:** No unmatched product references were found. All order items refer to existing products.

[Product relationship validation screenshot](../Screenshots/20_Product_Relationship_Validation.png)

## 5. Why this structure was selected

- Separate customer and product collections reduce repeated master data.
- Embedded order items keep the products of an order together in one document.
- The `$lookup` operator connects collections when customer or product details are needed.
- Reference validation checks help identify broken links before using the data for business analysis.
