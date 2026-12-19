# Blinkit – Delivery Operations Analysis

## DBMS Individual Assignment 2 | MongoDB Aggregation Pipelines

- **Name:** Prabhat Kumar Parashar
- **Roll Number:** 075059
- **Department:** Delivery Operations
- **Database:** `blinkit_delivery_assignment2`
- **Platform:** MongoDB Atlas

[View Assignment 2 Report (PDF)](075059_Prabhat%20Kumar%20Parashar_Assignment2_Report.pdf)

## 1. Project overview

This project uses a Blinkit-themed academic dataset to study delivery capacity planning and distance-wise delivery performance. The aim is to validate the data, connect related collections, solve two business problems using MongoDB aggregation pipelines, and give recommendations based on the results.

## 2. Dataset and database structure

| Collection | Records | Main fields |
|---|---:|---|
| `orders` | 5,000 | Order ID, customer ID, order date, promised and actual delivery times, status, order total, payment method, partner ID, store ID |
| `delivery_performance` | 5,000 | Order ID, partner ID, promised time, actual time, delay minutes, distance, status, delay reason |
| **Total documents** | **10,000** | **5,000 matching orders represented in two collections** |

The collections have a one-to-one relationship through `order_id`. The stored order dates range from 16 March 2023 to 4 November 2024 (UTC). CSV files were converted to JSON before import, with date fields represented using MongoDB Extended JSON.

- [Original CSV files](Dataset/CSV/)
- [JSON files used for import](Dataset/JSON/)
- [Validated JSON files](Dataset/Cleaned_JSON/)

**Dataset note:** This is an academic dataset treated as synthetic, not verified operational data from Blinkit. The original public dataset URL is not documented here.

## 3. Data preparation and validation

Ten validation queries were performed before business analysis. These checked duplicate IDs, missing values, delivery status classification, missing delay reasons, time calculations, collection relationships, distance and delivery duration.

| Validation | Result |
|---|---|
| Duplicate order IDs in either collection | None found |
| Missing values in checked essential fields | None found |
| Delivery records matched with orders | 5,000 |
| Incorrect delay calculations | 0 |
| Non-positive distances or deliveries before order placement | 0 |
| Missing reasons among delayed-status deliveries | 0 |
| Records removed or modified during validation | 0 |

The data shows a five-minute tolerance for the On Time status. A negative delay means that delivery occurred before the promised time, not that delivery duration was negative. No record needed to be changed based on the checks performed. The validated JSON copies therefore contain the same records as the imported JSON.

## 4. Business Problem 1 – Delivery Capacity Planning

**Question:** How can Blinkit improve delivery capacity planning to reduce delays?

**Stakeholder:** Operations Manager

| Query | Analysis |
|---|---|
| 1 | Hour-wise order demand |
| 2 | Hour-wise delivery delay rate |
| 3 | Daily workload versus delivery delays |
| 4 | Recorded delivery delay reasons |
| 5 | Priority hours for capacity planning |

### Key findings

- The highest order volume was 240 orders in the 08:00 hour (UTC), aggregated across all dates.
- Six clock-hour groups had both above-average demand and an above-average delay rate. The 13:00 hour was the leading priority by delayed order count: 239 orders, 88 delayed, and a 36.82% delay rate.
- High-demand days had a 31.03% delay rate compared with 29.02% on low-demand days, a difference of 2.01 percentage points.
- All 1,530 delayed-status deliveries had Traffic as their recorded reason. Their average delay was 14.49 minutes.

**Recommendation:** Review priority hours after confirming the local timezone, investigate staffing and route conditions, and test traffic-aware routing. The data does not establish a need for a specific increase in delivery partners.

## 5. Business Problem 2 – Distance and Delivery Performance

**Question:** How does delivery distance affect delivery performance, and how can Blinkit improve delivery efficiency?

**Stakeholder:** Delivery Operations Manager

| Query | Analysis |
|---|---|
| 1 | Distance-wise delivery delay rate |
| 2 | Distance-wise average delay among delayed orders |
| 3 | Distance-wise actual order-to-delivery duration |
| 4 | Distance-wise significant delay rate |

### Key findings

| Metric | Short (up to 2 km) | Medium (above 2 to 4 km) | Long (above 4 km) |
|---|---:|---:|---:|
| Deliveries | 1,741 | 2,193 | 1,066 |
| Delay rate | 30.96% | 30.14% | 30.96% |
| Mean delay among delayed orders (min) | 14.57 | 14.37 | 14.58 |
| Mean actual delivery duration (min) | 19.48 | 19.38 | 19.47 |
| Significant delay rate | 10.40% | 9.62% | 9.47% |

**Recommendation:** Do not restrict longer-distance deliveries based on these results alone. Investigate why some short-distance deliveries have serious delays and review medium-distance deliveries, which have the highest absolute number of serious delays. Distance alone does not explain the observed delays.

## 6. Overall delivery performance

| KPI | Result |
|---|---:|
| Total deliveries | 5,000 |
| On Time | 3,470 (69.40%) |
| Slightly Delayed | 1,037 (20.74%) |
| Significantly Delayed | 493 (9.86%) |
| Overall delayed deliveries | 1,530 (30.60%) |
| Average delay among delayed deliveries | 14.49 minutes |

Delay means time past the promised delivery time. Actual delivery duration means the time from order placement to actual delivery. The dataset classifies delays above 5 minutes as delayed and above 15 minutes as significantly delayed.

## 7. Practical work and project files

| Resource | Description |
|---|---|
| [Detailed documentation](Documentation/Business_Queries_and_Observations_Assignment2.md) | All 19 queries, stage explanations, outputs, observations, recommendations and limitations |
| [Runnable MongoDB JavaScript](MongoDB_Queries/MongoDB_Queries_Assignment2.js) | All 19 read-only pipelines, in screenshot order |
| [Practical screenshots](Screenshots/) | Database creation, import, validation and business analysis |
| [Saved aggregation pipelines](Screenshots/24_Saved_Aggregation_Pipelines.png) | Atlas My Queries evidence of 19 saved pipelines |

### Screenshot sequence

| Screenshots | Work covered |
|---|---|
| 01–04 | Database setup and import |
| 05–14 | Ten data validation queries |
| 15–19 | Five capacity planning queries |
| 20–23 | Four distance performance queries |
| 24 | Saved pipelines overview |

## 8. How to reproduce the analysis

1. Create a database named `blinkit_delivery_assignment2` in MongoDB Atlas.
2. Create collections named `orders` and `delivery_performance` and import their corresponding JSON files from `Dataset/JSON/`. Import each file once into an empty collection.
3. Open the relevant collection in Data Explorer, choose Aggregations and use TEXT mode to paste the pipeline array from the JavaScript file. Run the pipeline.
4. Alternatively, run the full JavaScript file from a terminal using MongoDB Shell (`mongosh`) with an authorized connection to the cluster:

   ```bash
   mongosh "<your-connection-string>" --file MongoDB_Queries/MongoDB_Queries_Assignment2.js
   ```

   Replace the placeholder with your own connection string privately. Do not publish passwords or connection credentials.
5. Compare results with the detailed documentation and screenshots. Three original Find filters were subsequently saved as equivalent `$match` pipelines. No query changes or deletes data.

## 9. Limitations

- The dataset is not confirmed real Blinkit operational data. Results apply to the supplied academic dataset only.
- The intended local timezone is unknown. Hour and day analysis uses stored UTC timestamps, not confirmed Indian local time.
- Traffic is the only recorded delay reason; other causes cannot be assessed directly.
- Each delivery partner ID appears once in the delivery dataset. Actual partner capacity, shifts and availability are not provided.
- Distance and demand groups are analyst-defined. Findings are descriptive, not causal or statistically tested.

## 10. Individual Dashboard – Blinkit Delivery Performance Analysis

### Business Problem

How can Blinkit improve delivery performance and reduce delivery delays?

### Dashboard Objective

The dashboard was created using MongoDB Atlas Charts to analyse delivery efficiency, identify delay patterns and support better operational planning.

### Live Dashboard

[Click here to view the Interactive Dashboard](https://charts.mongodb.com/charts-project-0-iawbqof/public/dashboards/eb51d9a3-b201-4575-8fe7-3cd7779491e6)

### Dashboard Preview

![Blinkit Operations Dashboard](Dashboard%20Screenshots/09_Final_Operations_Dashboard.png)

### Key Performance Indicators

| KPI | Value |
|---|---:|
| Total Orders | 5,000 |
| On-Time Delivery Rate | 69.40% |
| Delayed Delivery Rate | 30.60% |
| Average Delay Among Delayed Orders | 14.49 minutes |

### Dashboard Components

- Total Orders
- On-Time Delivery Rate
- Delayed Delivery Rate
- Average Delivery Delay
- Delivery Status Distribution
- Hour-wise Delivery Delay Rate
- Reasons for Delivery Delays
- Average Delay by Distance Group

### Key Insights

1. Out of 5,000 orders, 1,530 orders were delayed, representing 30.60% of total orders.
2. Traffic was the recorded reason for all delayed deliveries in the dataset.
3. Delivery delay rates peaked at approximately 36% during the 12:00 promised delivery hour.
4. Average delivery delays were similar across distance groups, suggesting that distance alone does not explain delivery delays.

### Business Recommendations

- Review delivery partner availability during high-delay hours.
- Test traffic-based route planning to reduce delays.
- Monitor delivery performance regularly.
- Investigate operational factors beyond delivery distance.

### Dashboard Screenshots

[View All Dashboard Screenshots](Dashboard%20Screenshots/)

### Methodology Note

The dashboard uses promised delivery hours for hourly delay analysis, while Assignment 2 capacity planning queries use order placement hours. Both analyses use stored UTC timestamps.

### Connection with Group Project

This individual dashboard represents the Delivery Operations department and contributes to the integrated Blinkit group project by providing insights into delivery efficiency and operational challenges.

## 11. Conclusion

The analysis of 5,000 orders shows that 69.40% of deliveries were completed on time, while 30.60% were delayed. The average delay among delayed orders was 14.49 minutes.

The findings highlight the importance of delivery capacity planning, traffic management and efficient resource allocation. Delivery distance alone did not explain the variation in delivery performance.

The interactive MongoDB Atlas dashboard helps management monitor delivery performance, identify high-delay hours and make informed operational decisions.

This assignment demonstrates the practical application of MongoDB in data validation, aggregation, collection relationships, business analysis and dashboard development.

## 12. Assignment Summary

| Component | Details |
|---|---|
| Collections | 2 |
| Total Documents | 10,000 |
| Unique Orders | 5,000 |
| Business Problems | 2 |
| Validation Queries | 10 |
| Business Queries | 9 |
| Saved Aggregation Pipelines | 19 |
| Practical Screenshots | 24 |
| Dashboard Screenshots | 9 |
| KPI Cards | 4 |
| Analytical Charts | 4 |
| Interactive Dashboard | 1 |
| Project Report | Included |

