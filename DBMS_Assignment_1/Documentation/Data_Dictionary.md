# Data Dictionary

**Project:** Grocery and Daily Essentials Store – MongoDB Database Management  
**Database:** `retail_assignment1`

The dataset is synthetic and was generated for this assignment. The dictionary describes the cleaned data structure: 20 customers, 15 products and 60 orders.

## 1. Customers collection (`customers`)

Stores basic details of customers.

| Field | Data type | Description | Example | Expected rule |
|---|---|---|---|---|
| `_id` | ObjectId | MongoDB-generated document identifier | Auto-generated | Unique |
| `customer_id` | String | Business ID of each customer | C001 | Unique, not empty |
| `name` | String | Customer name | Aarav | Not empty |
| `city` | String | City of the customer | Delhi | Not empty |

## 2. Products collection (`products`)

Stores product details and available inventory.

| Field | Data type | Description | Example | Expected rule |
|---|---|---|---|---|
| `_id` | ObjectId | MongoDB-generated document identifier | Auto-generated | Unique |
| `product_id` | String | Business ID of each product | P001 | Unique, not empty |
| `name` | String | Product name | Rice 5 kg | Not empty |
| `category` | String | Product category | Grocery | Consistent category name |
| `price` | Number (integer) | Listed price per product unit | 350 | Greater than zero |
| `stock` | Number (integer) | Number of units available | 91 | Zero or greater |

The cleaned categories are Grocery, Personal Care, Household and Stationery. Prices are treated as INR for this simulated store.

## 3. Orders collection (`orders`)

Stores order details and the products included in each order.

| Field | Data type | Description | Example | Expected rule |
|---|---|---|---|---|
| `_id` | ObjectId | MongoDB-generated document identifier | Auto-generated | Unique |
| `order_id` | String | Business ID of each order | O001 | Unique, not empty |
| `customer_id` | String | ID of the customer who placed the order | C020 | Must exist in customers |
| `order_date` | Date | Date on which the order was placed | 2026-11-17 | Valid BSON Date |
| `status` | String | Current order status | Completed | Completed, Pending or Cancelled |
| `items` | Array of objects | List of products included in the order | One or more item objects | Not empty |
| `items.product_id` | String | ID of the ordered product | P004 | Must exist in products |
| `items.quantity` | Number (integer) | Number of units ordered | 2 | Greater than zero |
| `items.unit_price` | Number (integer) | Price per unit recorded in the order | 125 | Greater than zero |

Example of an embedded order item:

```json
{
  "product_id": "P004",
  "quantity": 2,
  "unit_price": 125
}
```

The value of this item is calculated as quantity × unit price (2 × 125 = 250). It is not stored as a separate field in the dataset.

## Notes

- MongoDB automatically generated `_id` values on insertion; these are not present in the supplied JSON files.
- Dates in the JSON files use MongoDB Extended JSON (`$date`) to represent BSON dates.
- The raw data had a duplicate order ID, a quantity stored as a string and an inconsistent category name. The dictionary describes the intended cleaned types and rules.
- The expected rules listed above describe the data requirements; they are not database-enforced schema constraints unless separately configured.
