# Grocery and Daily Essentials Store

## DBMS – Individual Assignment 1: MongoDB Basics and Data Preparation

**Database:** `retail_assignment1`  
**Platform:** MongoDB Atlas (Data Explorer)

[View Assignment 1 Report (PDF)](075059_Prabhat%20Kumar%20Parashar_Assignment1_Report.pdf)

## 1. Project overview

This project uses MongoDB to manage the customers, products and orders of a small grocery and daily essentials store. The aim is to create a database, clean and validate its data, and use queries to answer basic business questions about inventory, customers and orders.

The dataset is synthetic and represents an imaginary store during November 2026. Prices are in INR and stock and quantities are measured in units. Three data-quality issues were deliberately included for testing: a duplicate order, a quantity stored as text and an inconsistent category name.

## 2. Database structure

| Collection | Purpose | Raw records | Cleaned records |
|---|---|---:|---:|
| `customers` | Customer ID, name and city | 20 | 20 |
| `products` | Product ID, name, category, price and stock | 15 | 15 |
| `orders` | Order ID, customer ID, date, status and embedded order items | 61 | 60 |
| **Total** | | **96** | **95** |

A customer can place many orders. Each order can contain multiple products, and a product can appear in many orders. Customer and product IDs link the collections. Order items are stored as an array inside each order document.

[Database overview](Screenshots/01_Database_Overview.png) | [Customers](Screenshots/02_Customers_Collection.png) | [Products](Screenshots/03_Products_Collection.png) | [Raw orders](Screenshots/04_Orders_Before_Cleaning.png)

## 3. Data cleaning and validation

| Issue | Action | Result |
|---|---|---|
| Duplicate order `O008` | Compared the two documents and removed one copy | Orders reduced from 61 to 60 |
| String quantity in order `O012` | Changed quantity `"2"` for product `P005` to Int32 `2` | No string quantities found on rechecking |
| Inconsistent category for `P007` | Changed `personal care ` to `Personal Care` | Four distinct categories instead of five; all 15 products retained |

Additional checks covered missing or empty basic fields, non-positive order quantities and prices, invalid product price and stock ranges, order date type, unmatched customer and product references, and duplicate customer and product IDs. No issues were returned by these checks on the cleaned dataset. These checks cover the specific conditions tested, not every possible data-quality issue.

See the [Data Cleaning Log](Documentation/Data_Cleaning_Log.md) for the queries, results and evidence.

## 4. Business queries and key findings

The following queries were performed in MongoDB Atlas after cleaning, in the same order as the practical work.

| No. | Business question | Main finding |
|---|---|---|
| 1 | Which products have low stock? | 7 of 15 products have stock below 30 units (assumed threshold). |
| 2 | Which products have the lowest stock? | Cooking Oil 1 L and Pencil Pack each have 13 units. |
| 3 | How can selected product details be displayed? | Name, price and stock are displayed for all 15 products. |
| 4 | How many orders are completed? | 45 of 60 orders (75%). |
| 5 | How many orders fall under each status? | 45 completed, 11 pending and 4 cancelled. |
| 6 | Which customers placed the most orders? | Diya has 6 orders; the other four customers displayed have 5 each. All statuses are included. |
| 7 | Which products sold the most units in completed orders? | Cooking Oil 1 L leads with 21 units, followed by Tea 250 g with 20 units. |

Cooking Oil has both the highest completed-order sales quantity and low available stock. The manager could review its restocking needs first. Pending orders can also be reviewed to improve order completion. These findings are illustrative because the dataset is simulated.

[Business questions, queries and observations](MongoDB_Queries/Business_Queries_and_Observations.md) | [Runnable MongoDB script](MongoDB_Queries/MongoDB_Queries.js)

## 5. Repository contents

```text
DBMS_Assignment_1/
├── README.md
├── Dataset/
│   ├── customers.json
│   ├── products.json
│   ├── orders.json
│   └── Cleaned_Dataset/
│       ├── customers.json
│       ├── products.json
│       └── orders.json
├── Documentation/
│   ├── Data_Dictionary.md
│   ├── Collection_Relationships.md
│   └── Data_Cleaning_Log.md
├── MongoDB_Queries/
│   ├── MongoDB_Queries.js
│   └── Business_Queries_and_Observations.md
└── Screenshots/
    └── Practical evidence (01–29)
```

- [Raw dataset and reconstructed cleaned dataset](Dataset/)
- [Data dictionary](Documentation/Data_Dictionary.md)
- [Collection relationships](Documentation/Collection_Relationships.md)
- [Screenshots](Screenshots/)

## 6. How to reproduce the work

1. Connect to a MongoDB instance and create an empty `retail_assignment1` database with `customers`, `products` and `orders` collections.
2. Insert the three raw JSON files into their corresponding collections using Atlas Data Explorer or an Extended JSON-compatible import tool. Convert the Extended JSON dates into BSON Date values. Do not insert both raw and cleaned files into the same collections.
3. Follow the cleaning log to reproduce the corrections. Alternatively, use the optional cleaning commands in the runnable script on a raw copy of the assignment database.
4. Run the validation and business queries in MongoDB Atlas or in `mongosh`. The script uses the assignment database and defaults to read-only mode (`APPLY_CLEANING = false`). Use the cleaned data for the reported business results.
5. Compare the outputs with the documented findings and screenshots. The cleaned JSON files are reconstructed from the original JSON with the same three corrections made in Atlas, not a direct database export.

## 7. Limitations and AI disclosure

This is a small simulated dataset and does not represent actual store transactions. The low-stock threshold of 30 units is an assumption, and the stock field is a sample snapshot rather than a reconciled inventory ledger. Order counts by customer include all statuses, while units sold are calculated only from completed orders.

ChatGPT was used to generate the synthetic dataset and assist with MongoDB queries, explanations and documentation. The practical work was performed in MongoDB Atlas, and screenshots were collected to record the results. No database credentials or connection strings are included in the project files.

## 8. Conclusion

This assignment demonstrates how MongoDB can store related business data, identify and correct data-quality issues, and provide useful information through filtering, sorting, projection, counting, grouping and relationship-based queries.
