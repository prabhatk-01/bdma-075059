// Grocery and Daily Essentials Store — Assignment 1
// Run in mongosh connected to the intended cluster. No credentials are included.
// Load the raw or cleaned JSON into retail_assignment1 before running.
// Default mode is read-only. Change APPLY_CLEANING to true ONLY for the raw dataset
// in the intended assignment database. The Atlas practical used manual edits/deletion;
// the optional commands below reproduce those changes in mongosh.
const assignmentDB = db.getSiblingDB('retail_assignment1');
const customers = assignmentDB.getCollection('customers');
const products = assignmentDB.getCollection('products');
const orders = assignmentDB.getCollection('orders');
const APPLY_CLEANING = false;
function show(label, value) { print('\n' + label); printjson(value); }
const duplicates = field => [{$group:{_id:'$'+field,count:{$sum:1}}},{$match:{count:{$gt:1}}}];
const categories = [{$group:{_id:'$category',count:{$sum:1}}}];
const missing = fields => ({$or:fields.map(field=>({[field]:{$in:[null,'']}}))});
const stringQuantity = {'items.quantity':{$type:'string'}};
show('01–04: Initial collection counts', {customers:customers.countDocuments({}),products:products.countDocuments({}),orders:orders.countDocuments({})});
show('05: Duplicate order IDs', orders.aggregate(duplicates('order_id')).toArray());
const copies = orders.find({order_id:'O008'}).sort({_id:1}).toArray();
show('06: Compare O008 records', copies);
if (APPLY_CLEANING && copies.length === 2) {
  const withoutId = ({_id,...rest}) => EJSON.stringify(rest);
  if (withoutId(copies[0]) !== withoutId(copies[1])) throw new Error('O008 records differ; review manually.');
  show('Remove only the second identical O008 record', orders.deleteOne({_id:copies[1]._id,order_id:'O008'}));
}
show('07: O008 after optional cleaning', orders.find({order_id:'O008'}).toArray());
show('08: Order count', orders.countDocuments({}));
show('09: String quantities', orders.find(stringQuantity).toArray());
if (APPLY_CLEANING) show('Convert the specific incorrect quantity to Int32', orders.updateOne({order_id:'O012', 'items.0.product_id':'P005', 'items.0.quantity':'2'},{$set:{'items.0.quantity':NumberInt(2)}}));
show('10: String quantity recheck', orders.find(stringQuantity).toArray());
show('11: Category counts before optional correction', products.aggregate(categories).toArray());
if (APPLY_CLEANING) show('Standardize P007 category', products.updateOne({product_id:'P007',category:'personal care '},{$set:{category:'Personal Care'}}));
show('12: Category counts', products.aggregate(categories).toArray());
show('13: Missing customer fields', customers.find(missing(['customer_id','name','city'])).toArray());
show('14: Missing product fields', products.find(missing(['product_id','name','category','price','stock'])).toArray());
show('15: Missing basic order fields / empty items', orders.find({$or:[...missing(['order_id','customer_id','order_date','status']).$or,{items:null},{items:{$size:0}}]}).toArray());
show('16: Invalid order quantities / prices', orders.find({$or:[{'items.quantity':{$lte:0}},{'items.unit_price':{$lte:0}}]}).toArray());
show('17: Invalid product prices / stock', products.find({$or:[{price:{$lte:0}},{stock:{$lt:0}}]}).toArray());
show('18: Incorrect date type', orders.find({order_date:{$not:{$type:'date'}}}).toArray());
show('19: Unmatched customers', orders.aggregate([
  {$lookup:{from:'customers',localField:'customer_id',foreignField:'customer_id',as:'customer_details'}},
  {$match:{customer_details:{$size:0}}}
]).toArray());
show('20: Unmatched products', orders.aggregate([
  {$unwind:'$items'},
  {$lookup:{from:'products',localField:'items.product_id',foreignField:'product_id',as:'product_details'}},
  {$match:{product_details:{$size:0}}}
]).toArray());
// Business queries: run on the cleaned dataset for the documented outputs.
// 21 / Q1: Which products may need restocking? Assumed threshold: below 30.
show('Q1: Low stock products', products.find({stock:{$lt:30}}).toArray());
// 22 / Q2: Which products have the lowest stock?
show('Q2: Products sorted by stock', products.find({}).sort({stock:1}).toArray());
// 23 / Q3: Display only product names, prices and stock.
show('Q3: Product projection', products.find({},{_id:0,name:1,price:1,stock:1}).toArray());
// 24 / Q4: How many orders have been completed?
show('Q4: Completed orders', orders.aggregate([{$match:{status:'Completed'}},{$count:'completed_orders'}]).toArray());
// 25 / Q5: How many orders fall under each status?
show('Q5: Orders by status', orders.aggregate([{$group:{_id:'$status',total_orders:{$sum:1}}}]).toArray());
// 26 / Q6: Which customers placed the most orders? All statuses included.
show('Q6: Top customers', orders.aggregate([
  {$group:{_id:'$customer_id',total_orders:{$sum:1}}},
  {$lookup:{from:'customers',localField:'_id',foreignField:'customer_id',as:'customer_details'}},
  {$project:{_id:0,customer_name:{$first:'$customer_details.name'},total_orders:1}},
  {$sort:{total_orders:-1}},{$limit:5}
]).toArray());
// 27 / Q7: Which five products have the highest sales quantity in completed orders?
show('Q7: Top selling products', orders.aggregate([
  {$match:{status:'Completed'}},{$unwind:'$items'},
  {$group:{_id:'$items.product_id',total_quantity:{$sum:'$items.quantity'}}},
  {$lookup:{from:'products',localField:'_id',foreignField:'product_id',as:'product_details'}},
  {$project:{_id:0,product_name:{$first:'$product_details.name'},total_quantity:1}},
  {$sort:{total_quantity:-1,product_name:1}},{$limit:5}
]).toArray());
show('28: Duplicate customer IDs', customers.aggregate(duplicates('customer_id')).toArray());
show('29: Duplicate product IDs', products.aggregate(duplicates('product_id')).toArray());
