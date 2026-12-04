
// ==================================
// STOCK MANAGEMENT
// ==================================


// ==================================
// ADJUST STOCK
// ==================================

function adjustStock(){

 const productIndex=Number(
  document.getElementById('adjustProduct').value
 );

 const type=document.getElementById('adjustType').value;

 const quantity=Number(
  document.getElementById('adjustQuantity').value
 );

 const reason=document.getElementById('adjustReason').value.trim();

 if(document.getElementById('adjustProduct').value===''){
  alert('একটি Product নির্বাচন করুন।');
  return;
 }

 if(!Number.isInteger(quantity)||quantity<=0){
  alert('সঠিক Quantity লিখুন।');
  return;
 }

 if(!reason){
  alert('Stock Adjustment-এর Reason লিখুন।');
  return;
 }

 const product=products[productIndex];

 if(!product){
  alert('Product পাওয়া যায়নি!');
  return;
 }

 const oldQuantity=Number(product.quantity)||0;

 if(type==='remove'&&quantity>oldQuantity){
  alert('বর্তমান Stock-এর চেয়ে বেশি কমানো যাবে না!');
  return;
 }

 const newQuantity=type==='add'
  ?oldQuantity+quantity
  :oldQuantity-quantity;

 if(!confirm(
  'আপনি কি '+product.name+' এর Stock পরিবর্তন করতে চান?'
  )){
  return;
 }

 product.quantity=newQuantity;

 stockAdjustments.unshift({
  date:new Date().toISOString(),
  productName:product.name,
  productCode:product.code||'',
  type:type,
  quantity:quantity,
  oldQuantity:oldQuantity,
  newQuantity:newQuantity,
  reason:reason
 });

 saveProducts();
 saveStockAdjustments();

 document.getElementById('adjustQuantity').value='';
 document.getElementById('adjustReason').value='';

 renderStockManagement();
 renderProducts();
 refreshProductOptions();
 refreshPurchaseProducts();
 updateDashboard();

 alert('Stock Adjustment Successfully Saved!');
}


// ==================================
// RENDER STOCK MANAGEMENT
// ==================================

function renderStockManagement(){

 const search=document.getElementById('stockSearch').value.toLowerCase();

 const adjustSelect=document.getElementById('adjustProduct');
 const selectedProduct=adjustSelect.value;

 adjustSelect.innerHTML='<option value="">Select Product</option>';

 products.forEach((p,index)=>{
  adjustSelect.innerHTML+=`
   <option value="${index}">
    ${escapeHTML(p.name)}
    ${p.code?' - '+escapeHTML(p.code):''}
   </option>
  `;
 });

 if(selectedProduct!==''&&products[selectedProduct]){
  adjustSelect.value=selectedProduct;
 }

 const totalProducts=products.length;

 const totalQuantity=products.reduce((sum,p)=>
  sum+Number(p.quantity||0),0
 );

 const totalPurchaseValue=products.reduce((sum,p)=>
  sum+(Number(p.quantity)||0)*(Number(p.purchase)||0),0
 );

 const totalSellingValue=products.reduce((sum,p)=>
  sum+(Number(p.quantity)||0)*(Number(p.selling)||0),0
 );

 const lowStock=products.filter(p=>
  Number(p.quantity)>0&&Number(p.quantity)<=10
 );

 const outOfStock=products.filter(p=>
  Number(p.quantity)<=0
 );

 document.getElementById('stockTotalProducts').textContent=totalProducts;
 document.getElementById('stockTotalQuantity').textContent=totalQuantity;
 document.getElementById('stockPurchaseValue').textContent=money(totalPurchaseValue);
 document.getElementById('stockSellingValue').textContent=money(totalSellingValue);
 document.getElementById('stockLowCount').textContent=lowStock.length;
 document.getElementById('stockOutCount').textContent=outOfStock.length;

 let rows='';

 products
 .filter(p=>
  (p.name||'').toLowerCase().includes(search)||
  (p.code||'').toLowerCase().includes(search)
 )
 .forEach(p=>{

  const quantity=Number(p.quantity)||0;
  const purchase=Number(p.purchase)||0;
  const value=quantity*purchase;

  let status='In Stock';

  if(quantity<=0){
   status='Out of Stock';
  }else if(quantity<=5){
   status='Low Stock';
  }

  rows+=`
   <tr>
    <td>${escapeHTML(p.code||'')}</td>
    <td>${escapeHTML(p.name||'')}</td>
    <td>${quantity}</td>
    <td>${escapeHTML(money(purchase))}</td>
    <td>${escapeHTML(money(value))}</td>
    <td>${status}</td>
   </tr>
  `;
 });

 if(!rows){
  rows='<tr><td colspan="6">No Products Found</td></tr>';
 }

 document.getElementById('stockTableBody').innerHTML=rows;

 let historyRows='';

 stockAdjustments.forEach(item=>{

  historyRows+=`
   <tr>
    <td>${new Date(item.date).toLocaleDateString('en-GB')}</td>
    <td>${escapeHTML(item.productName)}</td>
    <td>${item.type==='add'?'Stock Added':'Stock Removed'}</td>
    <td>${Number(item.quantity)}</td>
    <td>${Number(item.oldQuantity)}</td>
    <td>${Number(item.newQuantity)}</td>
    <td>${escapeHTML(item.reason)}</td>
   </tr>
  `;
 });

 if(!historyRows){
  historyRows='<tr><td colspan="7">No Adjustment History</td></tr>';
 }

 document.getElementById('stockAdjustmentHistory').innerHTML=historyRows;

 const fromDate=document.getElementById('stockFromDate').value;
 const toDate=document.getElementById('stockToDate').value;

 const movementSearch=document.getElementById('stockMovementSearch').value.toLowerCase();

 const filteredMovements=stockAdjustments.filter(item=>{

  const itemDate=new Date(item.date).toISOString().slice(0,10);
  const productName=(item.productName||'').toLowerCase();

  if(fromDate&&itemDate<fromDate)return false;
  if(toDate&&itemDate>toDate)return false;
  if(movementSearch&&!productName.includes(movementSearch))return false;

  return true;
 });

 let movementRows='';

 filteredMovements.forEach(item=>{

  movementRows+=`
   <tr>
    <td>${new Date(item.date).toLocaleDateString('en-GB')}</td>
    <td>${escapeHTML(item.productName||'')}</td>
    <td>${item.type==='add'?'Stock In':'Stock Out'}</td>
    <td>${Number(item.quantity)||0}</td>
    <td>${Number(item.oldQuantity)||0}</td>
    <td>${Number(item.newQuantity)||0}</td>
    <td>${escapeHTML(item.reason||'')}</td>
   </tr>
  `;
 });

 if(!movementRows){
  movementRows='<tr><td colspan="7">No Stock Movement Found</td></tr>';
 }

 document.getElementById('stockMovementHistory').innerHTML=movementRows;
}
q   