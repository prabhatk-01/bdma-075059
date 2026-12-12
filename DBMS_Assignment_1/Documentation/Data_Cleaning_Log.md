# Data Cleaning and Validation Log

**Project:** Grocery and Daily Essentials Store – MongoDB Database Management  
**Database:** `retail_assignment1`  
**Tool:** MongoDB Atlas Data Explorer

## 1. Data before and after cleaning

The dataset is synthetic. Three intentional data-quality issues were included to demonstrate cleaning. I checked the data using MongoDB queries and corrected the affected records using Atlas.

| Collection | Before cleaning | After cleaning | Change |
|---|---:|---:|---|
| Customers | 20 | 20 | No records removed |
| Products | 15 | 15 | One category corrected |
| Orders | 61 | 60 | One duplicate removed; one quantity corrected |
| **Total** | **96** | **95** | **One duplicate removed** |

## 2. Cleaning performed

### 2.1 Duplicate order

I grouped orders by `order_id` and checked for IDs with a count greater than one. Order `O008` appeared twice. Both records had customer `C009`, date 13 November 2026, status Completed and the same item (`P014`, quantity 1, unit price 80). I deleted only the second record in Atlas.

**Result:** `O008` appeared once after deletion. The order count decreased from 61 to 60.

Evidence: [Duplicate identified](../Screenshots/05_Duplicate_Order_Identified.png) | [Before deletion](../Screenshots/06_Duplicate_Records_Before_Deletion.png) | [After deletion](../Screenshots/07_Duplicate_Order_After_Cleaning.png) | [Final order count](../Screenshots/08_Orders_Count_After_Cleaning.png)

### 2.2 Incorrect quantity data type

I checked for order item quantities stored as strings. Order `O012` contained product `P005` with quantity `"2"` instead of numeric `2`. I changed its data type from String to Int32 in Atlas, without changing the other item in the order.

**Result:** The string-quantity check returned no results after correction. This allows the quantity to be used in numeric calculations.

Evidence: [Before correction](../Screenshots/09_Incorrect_Quantity_Data_Type.png) | [After correction](../Screenshots/10_Quantity_Data_Type_After_Correction.png)

### 2.3 Inconsistent product category

I grouped products by category and found that product `P007` (Soap 100 g) had the category `"personal care "` instead of `"Personal Care"`. I corrected the capital letters and removed the trailing space.

| Category | Before | After |
|---|---:|---:|
| Grocery | 5 | 5 |
| Personal Care | 3 | 4 |
| personal care (trailing space) | 1 | 0 |
| Household | 3 | 3 |
| Stationery | 3 | 3 |
| **Total products** | **15** | **15** |
| **Distinct categories** | **5** | **4** |

**Result:** The two category groups merged into one. No products were removed.

Evidence: [Before correction](../Screenshots/11_Category_Inconsistency_Before_Cleaning.png) | [After correction](../Screenshots/12_Category_After_Cleaning.png)

## 3. Validation after cleaning

I performed the following checks to verify the cleaned dataset. A result of zero means that no records matched the specific error condition tested.

| Validation check | Result | Evidence |
|---|---|---|
| Missing, null or empty customer ID, name or city | 0 matching records | [13](../Screenshots/13_Customers_Missing_Values_Check.png) |
| Missing, null or empty product ID, name, category, price or stock | 0 matching records | [14](../Screenshots/14_Products_Missing_Values_Check.png) |
| Missing, null or empty basic order fields; missing/null or empty items | 0 matching records | [15](../Screenshots/15_Orders_Missing_Values_Check.png) |
| Order item quantity or unit price less than or equal to zero | 0 matching records | [16](../Screenshots/16_Orders_Invalid_Values_Check.png) |
| Product price less than or equal to zero or stock below zero | 0 matching records | [17](../Screenshots/17_Products_Invalid_Values_Check.png) |
| Order date not stored as BSON Date | 0 matching records | [18](../Screenshots/18_Order_Date_Validation.png) |
| Order customer IDs without a matching customer | 0 unmatched orders | [19](../Screenshots/19_Customer_Relationship_Validation.png) |
| Order item product IDs without a matching product | 0 unmatched items | [20](../Screenshots/20_Product_Relationship_Validation.png) |
| Duplicate customer IDs (final check) | 0 duplicate ID groups | [28](../Screenshots/28_Customer_ID_Uniqueness_Check.png) |
| Duplicate product IDs (final check) | 0 duplicate ID groups | [29](../Screenshots/29_Product_ID_Uniqueness_Check.png) |

## 4. Conclusion

Three data-quality issues were corrected. The final dataset contains 95 records across the three collections. The checks above did not identify any further issues within the conditions tested. The cleaned data supports the business queries for inventory, order status and customer and product analysis.

The cleaned JSON files were reconstructed from the original dataset by applying the same three corrections made in Atlas; they are not a direct export of the live database. MongoDB-generated `_id` values are not included in those files. The screenshots show the actual practical work. The validation checks are not a guarantee against all possible data errors and do not represent enforced schema validation rules.
