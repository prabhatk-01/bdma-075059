# Business Queries and Observations – Assignment 2

**Student:** Prabhat Kumar Parashar  
**Roll number:** 075059  
**Company:** Blinkit (academic dataset)  
**Department:** Delivery Operations  
**Database:** `blinkit_delivery_assignment2`  
**Tool:** MongoDB Atlas

## 1. Project overview

The aim is to study delivery capacity planning and the relationship between delivery distance and delivery performance. The database contains 5,000 order records and 5,000 delivery performance records, representing 5,000 matching orders, not 10,000 separate orders. Both collections are connected using `order_id`. The data covers order dates from 16 March 2023 to 4 November 2024 (stored UTC dates).

The original CSVs were converted to JSON with dates stored as MongoDB Extended JSON dates, IDs as strings and numeric measures as numbers. After the checks below, no records were deleted or modified. The validated JSON copies therefore contain the same data as the imported JSON files.

**Reproduction:** Import the JSON files into the `orders` and `delivery_performance` collections of the named database. The [JavaScript file](../MongoDB_Queries/MongoDB_Queries_Assignment2.js) contains all 19 read-only aggregation pipelines in screenshot order. The arrays can also be pasted into the Atlas aggregation TEXT editor. Screenshots 07–09 originally used Find filters; equivalent `$match` pipelines were saved later.

**Evidence:** The practical screenshots show the Atlas queries and outputs. Counts and business metrics were also cross-checked using the two supplied JSON files. The complete hour-wise results below include rows beyond those visible in the screenshots. This cross-check was performed on local JSON data, not a new live Atlas execution.

### Metric definitions

| Metric | Definition |
|---|---|
| Delay minutes | (Actual delivery time − promised time) / 60,000, when subtracting BSON dates in milliseconds |
| Actual delivery duration | (Actual delivery time − order placement time) / 60,000 |
| Delayed order | Recorded Slightly Delayed or Significantly Delayed; equivalent to delay above 5 minutes in this dataset |
| Delay rate | Delayed orders / all orders in the relevant group × 100 |
| Significant delay rate | Orders more than 15 minutes after promised time / all orders in the group × 100 |
| Average delay | Mean time past promise among delayed deliveries only, unless specified otherwise |

MongoDB `$hour` and `$dateToString` use UTC by default. The source's intended local timezone is not confirmed; clock-hour labels below refer to stored UTC timestamps, not verified Indian local operating hours. The five-minute tolerance is an observed dataset rule, not Blinkit's official service policy.

## 2. Data cleaning and validation (10 queries)

The aim is to check data quality before performing business analysis. All checks are read-only.


### 05. Duplicate Orders Check

- **Collection:** `orders`
- **Saved pipeline:** `Duplicate_Orders_Check`
- **Question:** Are order IDs repeated?
- **Purpose:** Avoid counting the same order more than once.
- **Pipeline stages:** `$group` counts records for each order ID; `$match` retains counts greater than 1.

**Output**

No matching documents; 0 duplicate ID groups.

**Observation / action:** All 5,000 order IDs are unique. No removal was required.

[View screenshot 05](../Screenshots/05_Orders_Duplicate_Check.png) · [Runnable code (query 05)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 06. Duplicate Delivery Check

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Duplicate_Delivery_Check`
- **Question:** Is a delivery recorded more than once for an order?
- **Purpose:** Avoid inflated delivery and delay counts.
- **Pipeline stages:** `$group` counts each order ID; `$match` retains repeated IDs.

**Output**

No matching documents; 0 duplicate ID groups.

**Observation / action:** All 5,000 delivery order IDs are unique.

[View screenshot 06](../Screenshots/06_Delivery_Duplicate_Check.png) · [Runnable code (query 06)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 07. Delivery Missing Values Check

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Delivery_Missing_Values_Check`
- **Question:** Are essential delivery fields missing?
- **Purpose:** Make sure required IDs, timestamps, delay, distance and status are present.
- **Pipeline stages:** `$match` uses `$or` and `$in: [null, ""]` across seven required fields.

**Output**

0 matching records.

**Observation / action:** No missing, null or empty-string values were found in the seven checked fields. Delay reasons are checked separately in query 11.

[View screenshot 07](../Screenshots/07_Delivery_Missing_Values_Check.png) · [Runnable code (query 07)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 08. Orders Missing Values Check

- **Collection:** `orders`
- **Saved pipeline:** `Orders_Missing_Values_Check`
- **Question:** Are any of the ten order fields missing?
- **Purpose:** Ensure order information is available for analysis and joining.
- **Pipeline stages:** `$match` checks the ten fields using `$or` and `$in`.

**Output**

0 matching records.

**Observation / action:** No missing, null or empty-string values were found in the checked fields.

[View screenshot 08](../Screenshots/08_Orders_Missing_Values_Check.png) · [Runnable code (query 08)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 09. Delivery Status Consistency Check

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Delivery_Status_Consistency_Check`
- **Question:** How many On Time deliveries have positive delay minutes?
- **Purpose:** Identify a possible difference between recorded status and time past promise.
- **Pipeline stages:** `$match` selects On Time records where `delivery_time_minutes > 0`.

**Output**

1,568 matching records (31.36% of 5,000).

**Observation / action:** These records should not be changed until the status classification rule is understood. Query 10 checks that rule.

[View screenshot 09](../Screenshots/09_Delivery_Status_Consistency_Check.png) · [Runnable code (query 09)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 10. Delivery Status Classification Validation

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Delivery_Status_Classification_Validation`
- **Question:** What delay ranges are associated with each status?
- **Purpose:** Understand why positive time differences can be classified On Time.
- **Pipeline stages:** `$group` counts deliveries and calculates `$min` and `$max` of delay minutes for each status.

**Output**

| Status | Count | Minimum (min) | Maximum (min) | Share |
|---|---:|---:|---:|---:|
| On Time | 3,470 | -5 | 5 | 69.40% |
| Slightly Delayed | 1,037 | 6 | 15 | 20.74% |
| Significantly Delayed | 493 | 16 | 30 | 9.86% |

**Observation / action:** The observed status rule allows up to five minutes after promised time as On Time. The 1,568 records in query 09 are consistent with this rule.

[View screenshot 10](../Screenshots/10_Delivery_Status_Classification_Validation.png) · [Runnable code (query 10)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 11. Missing Delivery Reasons Check

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Missing_Delivery_Reasons_Check`
- **Question:** Are recorded reasons missing for delayed deliveries?
- **Purpose:** Check whether delay reasons can be used in business analysis.
- **Pipeline stages:** `$group` counts by status; `$ifNull`, `$eq` and `$cond` count missing or empty reasons.

**Output**

| Status | Deliveries | Missing reasons |
|---|---:|---:|
| On Time | 3,470 | 1,902 |
| Slightly Delayed | 1,037 | 0 |
| Significantly Delayed | 493 | 0 |

**Observation / action:** No delayed-status record has a missing reason. Blank reasons in the On Time group do not require filling.

[View screenshot 11](../Screenshots/11_Missing_Delivery_Reasons_Check.png) · [Runnable code (query 11)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 12. Delivery Time Accuracy Check

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Delivery_Time_Accuracy_Check`
- **Question:** Does the recorded delay match actual minus promised time?
- **Purpose:** Confirm that the time field is suitable for delay analysis.
- **Pipeline stages:** `$group` counts all rows and uses `$subtract`, `$divide`, `$ne` and `$cond` to count mismatches.

**Output**

5,000 records checked; 0 incorrect time calculations.

**Observation / action:** The field measures time relative to the promise, not actual order-to-delivery duration. Negative values mean early delivery.

[View screenshot 12](../Screenshots/12_Delivery_Time_Accuracy_Check.png) · [Runnable code (query 12)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 13. Order–Delivery Relationship Validation

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Order_Delivery_Relationship_Validation`
- **Question:** Does each delivery have a matching order?
- **Purpose:** Verify that the collections can be joined for business analysis.
- **Pipeline stages:** `$lookup` joins on `order_id`; `$group` uses `$size` and `$cond` to count matched and unmatched delivery records.

**Output**

5,000 total deliveries; 5,000 matched; 0 unmatched.

**Observation / action:** Together with the unique IDs verified in queries 05–06 and equal collection sizes, this supports a one-to-one relationship in this dataset.

[View screenshot 13](../Screenshots/13_Order_Delivery_Relationship_Validation.png) · [Runnable code (query 13)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 14. Distance and Duration Validation

- **Collection:** `delivery_performance`
- **Saved pipeline:** `Distance_and_Duration_Validation`
- **Question:** Are distances nonpositive or deliveries earlier than order placement?
- **Purpose:** Prevent invalid values from distorting operational measures.
- **Pipeline stages:** `$lookup` joins order details; `$unwind` opens the matched order; `$group` counts distances ≤ 0 and delivery timestamps before order placement.

**Output**

5,000 joined records; 0 invalid distances; 0 delivery timestamps before placement.

**Observation / action:** No corrections were required under these checks. This does not establish that every possible field is free of errors.

[View screenshot 14](../Screenshots/14_Distance_and_Duration_Validation.png) · [Runnable code (query 14)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


## 3. Business Problem 1 – Delivery Capacity Planning

**Problem statement:** How can Blinkit improve its delivery capacity planning to reduce delivery delays?

**Stakeholder:** Operations Manager.  
**Objective:** Identify high-demand hours, measure delay performance, compare demand groups, investigate recorded delay reasons and select hours for further capacity review.

The five queries follow this order: demand → delay rate → daily workload → recorded reasons → priority hours.


### 15. Hour-wise Order Demand

- **Collection:** `orders`
- **Saved pipeline:** `BP1_Hour_Wise_Order_Demand`
- **Question:** Which hours receive the most orders?
- **Purpose:** Identify busy clock-hour categories for shift planning.
- **Pipeline stages:** `$group` uses `$hour` and counts orders; `$project` renames the hour; `$sort` ranks by total orders descending.

**Output**

| Hour (UTC) | Total orders |
|---|---:|
| 08:00–08:59 | 240 |
| 13:00–13:59 | 239 |
| 19:00–19:59 | 228 |
| 20:00–20:59 | 227 |
| 18:00–18:59 | 226 |
| 00:00–00:59 | 221 |
| 07:00–07:59 | 217 |
| 05:00–05:59 | 216 |
| 04:00–04:59 | 215 |
| 23:00–23:59 | 213 |
| 01:00–01:59 | 209 |
| 06:00–06:59 | 204 |
| 15:00–15:59 | 204 |
| 17:00–17:59 | 204 |
| 10:00–10:59 | 203 |
| 02:00–02:59 | 200 |
| 22:00–22:59 | 198 |
| 16:00–16:59 | 197 |
| 14:00–14:59 | 197 |
| 21:00–21:59 | 195 |
| 12:00–12:59 | 193 |
| 03:00–03:59 | 189 |
| 11:00–11:59 | 184 |
| 09:00–09:59 | 181 |

**Observation / action:** 08:00 has the highest demand (240), followed by 13:00 (239). The 18:00–20:59 slots also have relatively high counts. Demand alone does not establish a staffing shortage.

[View screenshot 15](../Screenshots/15_Hour_Wise_Order_Demand.png) · [Runnable code (query 15)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 16. Hour-wise Delivery Delay Analysis

- **Collection:** `orders`
- **Saved pipeline:** `BP1_Hour_Wise_Delivery_Delay_Analysis`
- **Question:** Which order-placement hours have the highest delay rates?
- **Purpose:** Compare delivery performance rather than relying only on order counts.
- **Pipeline stages:** `$group` counts orders and delayed statuses; `$project` calculates delay rate with `$divide`, `$multiply` and `$round`; `$sort` ranks by delay rate.

**Output**

| Hour (UTC) | Total orders | Delayed orders | Delay rate |
|---|---:|---:|---:|
| 22:00–22:59 | 198 | 74 | 37.37% |
| 11:00–11:59 | 184 | 68 | 36.96% |
| 13:00–13:59 | 239 | 88 | 36.82% |
| 04:00–04:59 | 215 | 72 | 33.49% |
| 15:00–15:59 | 204 | 68 | 33.33% |
| 07:00–07:59 | 217 | 69 | 31.80% |
| 03:00–03:59 | 189 | 60 | 31.75% |
| 19:00–19:59 | 228 | 72 | 31.58% |
| 02:00–02:59 | 200 | 63 | 31.50% |
| 18:00–18:59 | 226 | 71 | 31.42% |
| 00:00–00:59 | 221 | 69 | 31.22% |
| 06:00–06:59 | 204 | 63 | 30.88% |
| 12:00–12:59 | 193 | 59 | 30.57% |
| 05:00–05:59 | 216 | 65 | 30.09% |
| 01:00–01:59 | 209 | 62 | 29.67% |
| 09:00–09:59 | 181 | 53 | 29.28% |
| 10:00–10:59 | 203 | 58 | 28.57% |
| 20:00–20:59 | 227 | 64 | 28.19% |
| 08:00–08:59 | 240 | 67 | 27.92% |
| 17:00–17:59 | 204 | 56 | 27.45% |
| 16:00–16:59 | 197 | 54 | 27.41% |
| 14:00–14:59 | 197 | 53 | 26.90% |
| 21:00–21:59 | 195 | 52 | 26.67% |
| 23:00–23:59 | 213 | 50 | 23.47% |

**Observation / action:** 22:00 has the highest rate (37.37%). At 13:00 there are 239 orders and 88 delayed orders (36.82%), making it a useful candidate for a capacity review.

[View screenshot 16](../Screenshots/16_Hour_Wise_Delivery_Delay_Analysis.png) · [Runnable code (query 16)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 17. Daily Workload vs Delivery Delays

- **Collection:** `orders`
- **Saved pipeline:** `BP1_Daily_Workload_vs_Delivery_Delays`
- **Question:** Do higher-demand days have higher delay rates?
- **Purpose:** Assess whether demand alone explains delays.
- **Pipeline stages:** First `$group` uses `$dateToString` and counts daily orders and delays; second `$group` uses `$switch` to classify days and sum totals; `$addFields` calculates delay rate; `$sort` ranks groups.

**Output**

| Daily demand category | Days | Orders | Delayed | Delay rate |
|---|---:|---:|---:|---:|
| High (11+) | 133 | 1,682 | 522 | 31.03% |
| Medium (6–10) | 366 | 2,908 | 889 | 30.57% |
| Low (1–5) | 101 | 410 | 119 | 29.02% |
| **Total** | **600** | **5,000** | **1,530** | **30.60%** |

**Observation / action:** The difference between high and low demand days is only 2.01 percentage points using the displayed rounded rates. Demand alone does not establish the cause of delays. These demand bands are analytical choices, not company standards. Days without orders are not included.

[View screenshot 17](../Screenshots/17_Daily_Workload_vs_Delivery_Delays.png) · [Runnable code (query 17)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 18. Delivery Delay Reasons Analysis

- **Collection:** `delivery_performance`
- **Saved pipeline:** `BP1_Delivery_Delay_Reasons_Analysis`
- **Question:** What recorded reasons explain delayed deliveries?
- **Purpose:** Identify operational issues worth investigating.
- **Pipeline stages:** `$match` selects the two delayed statuses; `$group` counts by reason and uses `$avg`; `$project` formats the result; `$sort` ranks reasons by count.

**Output**

| Recorded reason | Delayed orders | Share of delayed orders | Mean delay |
|---|---:|---:|---:|
| Traffic | 1,530 | 100% | 14.49 min |

**Observation / action:** Traffic is the only recorded reason for delayed-status orders. Traffic-aware routing and realistic time estimates are worth testing, but a synthetic dataset with one reason cannot prove that traffic is the sole real-world cause.

[View screenshot 18](../Screenshots/18_Delivery_Delay_Reasons_Analysis.png) · [Runnable code (query 18)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 19. Priority Hours for Capacity Planning

- **Collection:** `orders`
- **Saved pipeline:** `BP1_Priority_Hours_for_Capacity_Planning`
- **Question:** Which hours combine above-average demand with above-average delay rates?
- **Purpose:** Prioritize a review where both demand and delays are high.
- **Pipeline stages:** `$group` counts hourly demand and delays; `$addFields` computes the rate; `$match` selects at least 209 orders and more than 30.60% delayed; `$project` rounds and renames; `$sort` ranks by delayed count.

**Output**

| Hour (UTC) | Total orders | Delayed orders | Delay rate |
|---|---:|---:|---:|
| 13:00–13:59 | 239 | 88 | 36.82% |
| 04:00–04:59 | 215 | 72 | 33.49% |
| 19:00–19:59 | 228 | 72 | 31.58% |
| 18:00–18:59 | 226 | 71 | 31.42% |
| 00:00–00:59 | 221 | 69 | 31.22% |
| 07:00–07:59 | 217 | 69 | 31.80% |

**Observation / action:** Six hours qualify. 13:00 is the leading priority by delayed order count (88). The volume threshold comes from 5,000 / 24 = 208.33 and the rate threshold from 1,530 / 5,000 = 30.60%. Equal delayed counts may appear in a different order in Atlas.

[View screenshot 19](../Screenshots/19_Priority_Hours_for_Capacity_Planning.png) · [Runnable code (query 19)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### BP1 conclusion and recommendations

1. Review staffing and delivery partner availability at 13:00 first, then other qualifying hours, after confirming the source timezone.
2. Compare actual partner availability, store-level demand, route conditions and order preparation time before increasing headcount.
3. Test traffic-aware routing and monitor delay rates before and after any intervention. The current data cannot establish causal effects or the number of additional partners required.

## 4. Business Problem 2 – Distance and Delivery Performance

**Problem statement:** How does delivery distance affect delivery performance, and how can Blinkit improve delivery efficiency?

**Stakeholder:** Delivery Operations Manager.  
**Objective:** Compare the chance of delay, severity of delay, actual delivery duration and serious delay rate by distance.

Distance groups are analyst-defined: Short = up to 2 km; Medium = above 2 km and up to 4 km; Long = above 4 km. The same groups are used in all four queries. The three groups contain 1,741, 2,193 and 1,066 deliveries respectively.


### 20. Distance-wise Delivery Performance

- **Collection:** `delivery_performance`
- **Saved pipeline:** `BP2_Distance_Wise_Delivery_Performance`
- **Question:** Do longer delivery distances have a higher delay rate?
- **Purpose:** Compare the frequency of delays across distance groups.
- **Pipeline stages:** `$group` uses `$switch` for distance groups and `$cond` for delays above 5 minutes; `$addFields` calculates the rate; `$sort` ranks by delay rate.

**Output**

| Distance | Deliveries | Delayed | Delay rate |
|---|---:|---:|---:|
| Short | 1,741 | 539 | 30.96% |
| Medium | 2,193 | 661 | 30.14% |
| Long | 1,066 | 330 | 30.96% |
| **Total** | **5,000** | **1,530** | **30.60%** |

**Observation / action:** Short and long distances have the same rounded delay rate. The maximum displayed difference is 0.82 percentage points, with no clear increase across distance bands.

[View screenshot 20](../Screenshots/20_Distance_Wise_Delivery_Performance.png) · [Runnable code (query 20)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 21. Distance-wise Average Delay

- **Collection:** `delivery_performance`
- **Saved pipeline:** `BP2_Distance_Wise_Average_Delay`
- **Question:** When an order is delayed, is the delay longer at greater distances?
- **Purpose:** Compare delay severity among delayed orders only.
- **Pipeline stages:** `$match` retains delays above five minutes; `$group` calculates count, mean and maximum by distance group; `$addFields` rounds the mean; `$sort` ranks by mean.

**Output**

| Distance | Delayed | Mean delay | Maximum delay |
|---|---:|---:|---:|
| Long | 330 | 14.58 min | 30 min |
| Short | 539 | 14.57 min | 30 min |
| Medium | 661 | 14.37 min | 30 min |

**Observation / action:** Mean delay varies little by distance group. The displayed long–short difference is 0.01 minute.

[View screenshot 21](../Screenshots/21_Distance_Wise_Average_Delay.png) · [Runnable code (query 21)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 22. Distance-wise Actual Delivery Duration

- **Collection:** `delivery_performance`
- **Saved pipeline:** `BP2_Distance_Wise_Actual_Delivery_Duration`
- **Question:** Does the total order-to-delivery time rise with distance?
- **Purpose:** Measure actual duration separately from delay relative to promise.
- **Pipeline stages:** `$lookup` joins orders; `$unwind` exposes order details; `$addFields` computes minutes from placement to delivery; `$group` calculates mean by distance; second `$addFields` rounds the mean; `$sort` ranks duration.

**Output**

| Distance | Deliveries | Mean actual duration |
|---|---:|---:|
| Short | 1,741 | 19.48 min |
| Long | 1,066 | 19.47 min |
| Medium | 2,193 | 19.38 min |

**Observation / action:** Actual duration is approximately 19.4 minutes in all groups. The data shows no clear increase in average duration with distance.

[View screenshot 22](../Screenshots/22_Distance_Wise_Actual_Delivery_Duration.png) · [Runnable code (query 22)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### 23. Distance-wise Significant Delays

- **Collection:** `delivery_performance`
- **Saved pipeline:** `BP2_Distance_Wise_Significant_Delays`
- **Question:** Which distance group has the highest serious delay rate?
- **Purpose:** Compare risk of delivery more than 15 minutes after promise.
- **Pipeline stages:** `$group` defines distance bands and counts delays above 15 minutes; `$addFields` calculates significant delay rate; `$sort` ranks groups.

**Output**

| Distance | Deliveries | Significant delays | Significant delay rate |
|---|---:|---:|---:|
| Short | 1,741 | 181 | 10.40% |
| Medium | 2,193 | 211 | 9.62% |
| Long | 1,066 | 101 | 9.47% |
| **Total** | **5,000** | **493** | **9.86%** |

**Observation / action:** Short-distance deliveries have the highest rate, while medium-distance deliveries have the highest count. The total 493 matches the status validation output. Distance alone does not explain serious delays.

[View screenshot 23](../Screenshots/23_Distance_Wise_Significant_Delays.png) · [Runnable code (query 23)](../MongoDB_Queries/MongoDB_Queries_Assignment2.js)


### BP2 conclusion and recommendations

Do not restrict long-distance deliveries based solely on the results of this dataset. Review short-distance serious delays and the larger absolute number of serious delays in medium-distance deliveries. Investigate preparation time, store location, routing and partner availability with richer operational data before changing service areas or promised delivery times.

## 5. Final findings and calculation checks

| Check | Result |
|---|---:|
| Matched orders | 5,000 |
| On Time | 3,470 (69.40%) |
| Slightly Delayed | 1,037 (20.74%) |
| Significantly Delayed | 493 (9.86%) |
| All delayed orders | 1,530 (30.60%) |
| Average delay among delayed orders | 14.49 min |
| Priority clock-hour groups | 6 |
| Business queries | 9 |
| Total saved aggregation pipelines | 19 |

Checks: 3,470 + 1,037 + 493 = 5,000; 1,037 + 493 = 1,530; 539 + 661 + 330 = 1,530; 181 + 211 + 101 = 493. The daily and distance group order counts also total 5,000. The displayed percentages are rounded to two decimal places.

## 6. Limitations

- The dataset is used as a synthetic academic example, not verified company operational data. Findings cannot be generalized directly to real Blinkit operations.
- Traffic is the only recorded delay reason among delayed deliveries. Other possible causes are not measured.
- Each of the 5,000 delivery partner IDs appears once in the delivery dataset. Individual partner productivity and utilization cannot be reliably estimated from this data. Staffing shifts, actual capacity and availability are not provided.
- The intended local timezone is unknown; hour analysis uses stored UTC timestamps. Aggregate clock-hour counts are across the full dataset, not orders arriving in a single hour on a particular date.
- Demand and distance categories are analyst-defined. Results are descriptive, with no statistical significance testing or causal claims.
- Missing-value tests check null, absent and empty-string values in the specified fields; they are not a complete data quality audit.

## 7. Practical evidence and files

- Screenshots 01–04: database creation, data import and collection overview.
- Screenshots 05–14: validation checks linked above.
- Screenshots 15–19: Business Problem 1.
- Screenshots 20–23: Business Problem 2.
- [Screenshot 24 – All saved aggregation pipelines](../Screenshots/24_Saved_Aggregation_Pipelines.png).
- [Runnable MongoDB queries](../MongoDB_Queries/MongoDB_Queries_Assignment2.js).
- [Original CSV dataset](../Dataset/CSV/), [JSON dataset](../Dataset/JSON/) and [validated JSON dataset](../Dataset/Cleaned_JSON/).

The screenshot links assume the filenames and folder layout used during the practical. The full set of 19 pipelines is saved in Atlas, and the JavaScript file retains the same logical sequence for reproduction.
