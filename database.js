
// ==================================
// DATABASE
// ==================================

let products=JSON.parse(localStorage.getItem('habibProducts')||'[]');

// WEIGHTED AVERAGE COST INITIALIZATION
products.forEach(p=>{

 const quantity=Number(p.quantity)||0;
 const purchase=Number(p.purchase)||0;

 if(p.avgPurchaseCost===undefined){
  p.avgPurchaseCost=purchase;
 }

 if(p.stockValue===undefined){
  p.stockValue=quantity*p.avgPurchaseCost;
 }

});

let sales=JSON.parse(localStorage.getItem('habibSales')||'[]');

// DUE PAYMENT DATABASE
let duePayments=JSON.parse(
 localStorage.getItem('habibDuePayments')||'[]'
);

function saveDuePayments(){
 localStorage.setItem(
  'habibDuePayments',
  JSON.stringify(duePayments)
 );
}

let purchases=JSON.parse(localStorage.getItem('habibPurchases')||'[]');

// ==================================
// CUSTOMER DATABASE
// ==================================

let customers=JSON.parse(localStorage.getItem('habibCustomers')||'[]');

let customerEditIndex=-1;

function saveCustomers(){
 localStorage.setItem('habibCustomers',JSON.stringify(customers));
}

// SUPPLIER DATABASE

let suppliers=JSON.parse(localStorage.getItem('habibSuppliers')||'[]');

// SUPPLIER PAYMENT DATABASE
let supplierPayments=JSON.parse(
 localStorage.getItem('habibSupplierPayments')||'[]'
);

function saveSupplierPayments(){
 localStorage.setItem(
  'habibSupplierPayments',
  JSON.stringify(supplierPayments)
 );
}

// Migrate old purchases with Supplier ID
let purchaseIdUpdated=false;

purchases.forEach(p=>{
 if(!p.supplierId){
  const supplier=suppliers.find(s=>
   s.name===p.supplier &&
   (!p.mobile || s.mobile===p.mobile)
  );

  if(supplier){
   p.supplierId=supplier.id;
   purchaseIdUpdated=true;
  }
 }
});

if(purchaseIdUpdated){
 savePurchases();
}

let supplierEditIndex=-1;

// Supplier Product Catalog Storage
let supplierCatalog=JSON.parse(
 localStorage.getItem('habibSupplierCatalog')||'{}'
);

function saveSupplierCatalog(){
 localStorage.setItem(
  'habibSupplierCatalog',
  JSON.stringify(supplierCatalog)
 );
}

function refreshCatalogDropdowns(){
 const supplierSelect=document.getElementById('catalogSupplier');
 const productSelect=document.getElementById('catalogProduct');

 if(!supplierSelect || !productSelect)return;

 const selectedSupplier=supplierSelect.value;

 supplierSelect.innerHTML='<option value="">Select Supplier</option>';

 suppliers.forEach(s=>{
  const option=document.createElement('option');
  option.value=s.id;
  option.textContent=s.name;
  supplierSelect.appendChild(option);
 });

 if(selectedSupplier && suppliers.some(s=>s.id===selectedSupplier)){
  supplierSelect.value=selectedSupplier;
 }

 productSelect.innerHTML='<option value="">Select Product</option>';

 products.forEach((p,i)=>{
  const option=document.createElement('option');
  option.value=i;
  option.textContent=p.name+' ('+(p.code||'No Code')+')';
  productSelect.appendChild(option);
 });

 renderSupplierCatalog();
}

function renderSupplierCatalog(){
 const supplierId=document.getElementById('catalogSupplier').value;
 const list=document.getElementById('supplierCatalogList');

 if(!list)return;

 list.innerHTML='';

 if(!supplierId){
  list.innerHTML='<tr><td colspan="4" class="empty">Select a Supplier</td></tr>';
  return;
 }

 const items=supplierCatalog[supplierId]||[];

 if(items.length===0){
  list.innerHTML='<tr><td colspan="4" class="empty">No products added</td></tr>';
  return;
 }

 items.forEach((item,i)=>{
  const tr=document.createElement('tr');

  [i+1,item.name,item.code||'-'].forEach(value=>{
   const td=document.createElement('td');
   td.textContent=value;
   tr.appendChild(td);
  });

  const td=document.createElement('td');
  const del=document.createElement('button');
  del.className='danger';
  del.textContent='Remove';

  del.onclick=()=>{
   if(confirm('Remove this product from supplier catalog?')){
    supplierCatalog[supplierId].splice(i,1);
    saveSupplierCatalog();
    renderSupplierCatalog();
   }
  };

  td.appendChild(del);
  tr.appendChild(td);
  list.appendChild(tr);
 });
}

function addSupplierCatalogProduct(){
 const supplierId=document.getElementById('catalogSupplier').value;
 const productIndex=document.getElementById('catalogProduct').value;

 if(!supplierId){
  alert('Please select a Supplier!');
  return;
 }

 if(productIndex===''){
  alert('Please select a Product!');
  return;
 }

 const product=products[Number(productIndex)];

 if(!product){
  alert('Product not found!');
  return;
 }

 if(!supplierCatalog[supplierId]){
  supplierCatalog[supplierId]=[];
 }

 const exists=supplierCatalog[supplierId].some(item=>
  item.code===product.code && item.name===product.name
 );

 if(exists){
  alert('এই Product আগে থেকেই Catalog-এ আছে!');
  return;
 }

 supplierCatalog[supplierId].push({
  name:product.name,
  code:product.code||''
 });

 saveSupplierCatalog();
 renderSupplierCatalog();

 document.getElementById('catalogProduct').value='';

 alert('Product added to Supplier Catalog Successfully!');
}

// ==================================
// EXPENSE DATABASE
// ==================================

let expenses=JSON.parse(localStorage.getItem('habibExpenses')||'[]');
let expenseEditIndex=-1;

function saveExpenses(){
 localStorage.setItem('habibExpenses',JSON.stringify(expenses));
}

function saveSuppliers(){
  // Ensure every supplier has a permanent ID
let supplierIdUpdated=false;

suppliers.forEach(s=>{
 if(!s.id){
  s.id='SUP-'+Date.now()+'-'+
   Math.floor(Math.random()*1000000);
  supplierIdUpdated=true;
 }
});

if(supplierIdUpdated){
 saveSuppliers();
}
 localStorage.setItem('habibSuppliers',JSON.stringify(suppliers));
}

let editIndex=-1;
let cart=[];
let purchaseCart=[];
let purchaseEditInvoice=null;
let saleEditInvoice=null;

function saveProducts(){
 localStorage.setItem('habibProducts',JSON.stringify(products));
}

function saveSales(){
 localStorage.setItem('habibSales',JSON.stringify(sales));
}

function savePurchases(){
 localStorage.setItem('habibPurchases',JSON.stringify(purchases));
}

function money(value){
 return '৳ '+Number(value||0).toFixed(2);
}

function today(){
 const d=new Date();
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
