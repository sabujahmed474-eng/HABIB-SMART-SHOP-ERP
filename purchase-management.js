
// ==================================
// PURCHASE MANAGEMENT
// ==================================

// ==================================
// REFRESH PURCHASE PRODUCTS
// ==================================

function refreshPurchaseProducts(){
 const select=document.getElementById('purchaseProduct');
 if(!select)return;

 const supplierId=document.getElementById('purchaseSupplier').value;

 select.innerHTML='<option value="">Select Product</option>';

 if(!supplierId)return;

 const catalog=supplierCatalog[supplierId]||[];

 catalog.forEach(item=>{
  const index=products.findIndex(p=>{
   const productName=(p.name||'').trim().toLowerCase();
   const catalogName=(item.name||'').trim().toLowerCase();

   const productCode=(p.code||'').trim();
   const catalogCode=(item.code||'').trim();

   return productName===catalogName &&
    productCode===catalogCode;
  });

  if(index===-1)return;

  const p=products[index];
  const option=document.createElement('option');

  option.value=index;
  option.textContent=p.name+' ('+(p.code||'No Code')+')';

  select.appendChild(option);
 });
}

// ==================================
// ADD PURCHASE CART
// ==================================

function addPurchaseCart(){
 const index=document.getElementById('purchaseProduct').value;
 const qty=Number(document.getElementById('purchaseQuantity').value);
 const price=Number(document.getElementById('purchaseUnitPrice').value);

 if(index===''){alert('Please select a product!');return;}
 if(!Number.isInteger(qty)||qty<1){alert('Enter a valid quantity!');return;}
 if(!Number.isFinite(price)||price<0){alert('Enter a valid purchase price!');return;}

 const p=products[Number(index)];
 if(!p){alert('Product not found!');return;}

 const existing=purchaseCart.find(x=>x.productIndex===Number(index));

 if(existing){
  existing.quantity+=qty;
  existing.price=price;
 }else{
  purchaseCart.push({
   productIndex:Number(index),
   name:p.name,
   code:p.code,
   quantity:qty,
   price:price
  });
 }

 document.getElementById('purchaseQuantity').value=1;
 renderPurchaseCart();
}

// ==================================
// RENDER PURCHASE CART
// ==================================

function renderPurchaseCart(){
 const list=document.getElementById('purchaseCartList');
 list.innerHTML='';

 if(purchaseCart.length===0){
  list.innerHTML='<tr><td colspan="5" class="empty">No product added</td></tr>';
 }else{
  purchaseCart.forEach((item,i)=>{
   const tr=document.createElement('tr');

   const nameTd=document.createElement('td');
   nameTd.textContent=item.name;
   tr.appendChild(nameTd);

   const qtyTd=document.createElement('td');
   const qtyInput=document.createElement('input');
   qtyInput.type='number';
   qtyInput.min='1';
   qtyInput.value=item.quantity;
   qtyInput.style.width='80px';

   qtyInput.onchange=()=>{
    const qty=Number(qtyInput.value);

    if(!Number.isInteger(qty)||qty<1){
     alert('সঠিক Quantity দিন!');
     qtyInput.value=item.quantity;
     return;
    }

    item.quantity=qty;
    renderPurchaseCart();
   };

   qtyTd.appendChild(qtyInput);
   tr.appendChild(qtyTd);

   const priceTd=document.createElement('td');
   const priceInput=document.createElement('input');
   priceInput.type='number';
   priceInput.min='0';
   priceInput.step='0.01';
   priceInput.value=item.price;
   priceInput.style.width='100px';

   priceInput.onchange=()=>{
    const price=Number(priceInput.value);

    if(!Number.isFinite(price)||price<0){
     alert('সঠিক Price দিন!');
     priceInput.value=item.price;
     return;
    }

    item.price=price;
    renderPurchaseCart();
   };

   priceTd.appendChild(priceInput);
   tr.appendChild(priceTd);

   const totalTd=document.createElement('td');
   totalTd.textContent=money(item.quantity*item.price);
   tr.appendChild(totalTd);

   const td=document.createElement('td');
   const btn=document.createElement('button');
   btn.className='danger';
   btn.textContent='Remove';

   btn.onclick=()=>{
    purchaseCart.splice(i,1);
    renderPurchaseCart();
   };

   td.appendChild(btn);
   tr.appendChild(td);
   list.appendChild(tr);
  });
 }

 updatePurchaseSummary();
}

// ==================================
// GET PURCHASE TOTAL
// ==================================

function getPurchaseTotal(){
 return purchaseCart.reduce((sum,item)=>sum+item.quantity*item.price,0);
}

// ==================================
// UPDATE PURCHASE SUMMARY
// ==================================

function updatePurchaseSummary(){
 const total=getPurchaseTotal();
 const paid=Number(document.getElementById('purchasePaid').value)||0;

 document.getElementById('purchaseGrandTotal').textContent=money(total);

 document.getElementById('purchaseDue').value=
  Math.max(0,total-paid).toFixed(2);
}

// ==================================
// CLEAR PURCHASE CART
// ==================================

function clearPurchaseCart(){
 if(purchaseCart.length===0)return;

 if(confirm('Clear purchase cart?')){
  purchaseCart=[];
  document.getElementById('purchasePaid').value=0;
  renderPurchaseCart();
 }
}

// ==================================
// SAVE EDITED PURCHASE
// ==================================

function saveEditedPurchase(){

 const purchase=purchases.find(p=>p.invoice===purchaseEditInvoice);

 if(!purchase){
  alert('Original Purchase not found!');
  purchaseEditInvoice=null;
  return;
 }

 if(purchaseCart.length===0){
  alert('Please add products first!');
  return;
 }

 const total=getPurchaseTotal();
 const paid=Number(document.getElementById('purchasePaid').value);
 const supplierId=document.getElementById('purchaseSupplier').value;
 const selectedSupplier=suppliers.find(s=>s.id===supplierId);

 if(!selectedSupplier){
  alert('Please select a valid Supplier!');
  return;
 }

 if(!Number.isFinite(paid)||paid<0||paid>total){
  alert('Please enter a valid Paid Amount!');
  return;
 }

 // Validate new purchase items
 for(const item of purchaseCart){

  const product=products[item.productIndex];

  if(!product){
   alert('A selected product no longer exists!');
   return;
  }

  if(!Number.isInteger(Number(item.quantity))||Number(item.quantity)<1){
   alert('Invalid product quantity!');
   return;
  }

  if(!Number.isFinite(Number(item.price))||Number(item.price)<0){
   alert('Invalid purchase price!');
   return;
  }
 }

 // Check affected products
 const affectedItems=[
  ...(purchase.items||[]),
  ...purchaseCart.map(item=>({
   name:item.name,
   code:item.code||''
  }))
 ];

 for(const item of affectedItems){

  const product=products.find(p=>
   p.name===item.name &&
   (p.code||'')===(item.code||'')
  );

  if(!product){
   alert('Product not found: '+item.name);
   return;
  }

  // Check later purchase history
  const hasLaterPurchase=purchases.some(p=>{

   if(p.invoice===purchase.invoice)return false;

   const isLater=
    String(p.date||'')>String(purchase.date||'')||
    (
     String(p.date||'')===String(purchase.date||'')&&
     String(p.createdAt||'')>String(purchase.createdAt||'')
    );

   return isLater&&(p.items||[]).some(pi=>
    pi.name===product.name&&
    (pi.code||'')===(product.code||'')
   );
  });

  if(hasLaterPurchase){
   alert(
    'এই পণ্যের পরে আরেকটি Purchase হয়েছে: '+item.name+
    '\nনিরাপত্তার জন্য পুরোনো Purchase Edit করা যাচ্ছে না।'
   );
   return;
  }

  // Check sales history
  const hasSales=sales.some(s=>
   (s.items||[]).some(si=>
    (si.code&&si.code===product.code)||
    (!si.code&&si.name===product.name)
   )
  );

  if(hasSales){
   alert(
    'এই পণ্যটি ইতোমধ্যে বিক্রি হয়েছে: '+item.name+
    '\nনিরাপত্তার জন্য এই Purchase Edit করা যাচ্ছে না।'
   );
   return;
  }

 }

 // Check stock before reversing old purchase
 for(const item of purchase.items){

  const product=products.find(p=>
   p.name===item.name &&
   (p.code||'')===(item.code||'')
  );

  const totalOldQty=(purchase.items||[])
   .filter(pi=>
    pi.name===item.name &&
    (pi.code||'')===(item.code||'')
   )
   .reduce((sum,pi)=>sum+Number(pi.quantity||0),0);

  if(Number(product.quantity)<totalOldQty){
   alert('Stock is insufficient to edit this Purchase: '+item.name);
   return;
  }
 }

 // Reverse old purchase stock and value
 purchase.items.forEach(item=>{

  const product=products.find(p=>
   p.name===item.name &&
   (p.code||'')===(item.code||'')
  );

  const oldQty=Number(product.quantity)||0;
  const oldValue=Number(product.stockValue);

  const currentValue=Number.isFinite(oldValue)
   ?oldValue
   :oldQty*(Number(product.avgPurchaseCost)||Number(product.purchase)||0);

  const removeQty=Number(item.quantity)||0;
  const removeValue=removeQty*(Number(item.price)||0);

  const newQty=oldQty-removeQty;
  const newValue=Math.max(0,currentValue-removeValue);

  product.quantity=newQty;
  product.stockValue=newValue;
  product.avgPurchaseCost=newQty>0?newValue/newQty:0;
  product.purchase=product.avgPurchaseCost;
 });

 // Prepare edited purchase history
 const editedPurchaseItems=purchaseCart.map(item=>({

  name:item.name,
  code:item.code||'',
  quantity:Number(item.quantity),
  price:Number(item.price),
  total:Number(item.quantity)*Number(item.price)

 }));

 // Apply new purchase using WAC
 purchaseCart.forEach(item=>{

  const product=products[item.productIndex];

  const oldQty=Number(product.quantity)||0;
  const oldValue=Number(product.stockValue)||0;

  const addQty=Number(item.quantity);
  const addValue=addQty*Number(item.price);

  const newQty=oldQty+addQty;
  const newValue=oldValue+addValue;

  product.quantity=newQty;
  product.stockValue=newValue;
  product.avgPurchaseCost=newQty>0?newValue/newQty:0;
  product.purchase=product.avgPurchaseCost;

 });

 const date=document.getElementById('purchaseDate').value||today();

 purchase.supplierId=supplierId;
 purchase.supplier=selectedSupplier.name;
 purchase.mobile=selectedSupplier.mobile||'';
 purchase.date=date;
 purchase.items=editedPurchaseItems;
 purchase.total=total;
 purchase.paid=paid;
 purchase.due=total-paid;
 purchase.updatedAt=new Date().toISOString();

 saveProducts();
 savePurchases();

 purchaseEditInvoice=null;
 purchaseCart=[];

 document.getElementById('purchaseSupplier').value='';
 document.getElementById('supplierMobile').value='';
 document.getElementById('purchasePaid').value=0;
 document.getElementById('purchaseDate').value=today();
 document.getElementById('purchaseProduct').value='';
 document.getElementById('purchaseUnitPrice').value='';
 document.getElementById('purchaseQuantity').value=1;

 renderPurchaseCart();
 renderPurchaseHistory();
 refreshPurchaseProducts();
 renderProducts();
 updateDashboard();

 alert('Purchase Updated Successfully!\nInvoice: '+purchase.invoice);
}

// ==================================
// COMPLETE PURCHASE
// ==================================

function completePurchase(){

 if(purchaseEditInvoice){
  saveEditedPurchase();
  return;
 }

 if(purchaseCart.length===0){alert('Please add products first!');return;}

 const total=getPurchaseTotal();
 const paid=Number(document.getElementById('purchasePaid').value);

 const supplierId=document.getElementById('purchaseSupplier').value;
 const selectedSupplier=suppliers.find(s=>s.id===supplierId);

 const supplier=selectedSupplier ? selectedSupplier.name : '';
 const mobile=selectedSupplier ? (selectedSupplier.mobile||'') : '';

 const date=document.getElementById('purchaseDate').value||today();

 if(!selectedSupplier){
  alert('Please select a valid Supplier!');
  return;
 }

 if(!Number.isFinite(paid)||paid<0||paid>total){
  alert('Please enter a valid Paid Amount!');
  return;
 }

 // Check that all products still exist
 for(const item of purchaseCart){

  if(!products[item.productIndex]){
   alert('A selected product no longer exists. Please clear the cart and try again.');
   return;
  }
 }

 const invoice='PUR-'+Date.now();

 const purchaseItems=purchaseCart.map(item=>{

  const product=products[item.productIndex];

  return {
   name:item.name,
   code:item.code,
   quantity:item.quantity,
   price:item.price,
   previousPurchasePrice:Number(product.purchase)||0,
   total:item.quantity*item.price
  };
 });

 const purchase={
  invoice,
  supplierId,
  date,
  supplier,
  mobile,
  items:purchaseItems,
  total,
  paid,
  due:total-paid,
  createdAt:new Date().toISOString()
 };

 // UPDATE STOCK USING WEIGHTED AVERAGE COST
 purchaseCart.forEach(item=>{

  const p=products[item.productIndex];

  const oldQty=Number(p.quantity)||0;
  const oldAvg=Number(p.avgPurchaseCost)||0;

  const purchaseQty=Number(item.quantity)||0;
  const purchasePrice=Number(item.price)||0;

  const newQty=oldQty+purchaseQty;

  const newStockValue=
   (oldQty*oldAvg)+(purchaseQty*purchasePrice);

  const newAvg=newQty>0
   ?newStockValue/newQty
   :0;

  p.quantity=newQty;
  p.avgPurchaseCost=newAvg;
  p.stockValue=newStockValue;

  // Product Purchase Price shows Weighted Average Cost
  p.purchase=newAvg;

 });

 purchases.unshift(purchase);

 saveProducts();
 savePurchases();

 alert(
  'Purchase Completed Successfully!\nInvoice: '+invoice+
  '\nTotal: '+money(total)+
  '\nPaid: '+money(paid)+
  '\nDue: '+money(total-paid)
 );

 purchaseCart=[];

 document.getElementById('purchaseSupplier').value='';
 document.getElementById('supplierMobile').value='';
 document.getElementById('purchasePaid').value=0;
 document.getElementById('purchaseDate').value=today();
 document.getElementById('purchaseProduct').value='';
 document.getElementById('purchaseUnitPrice').value='';
 document.getElementById('purchaseQuantity').value=1;

 renderPurchaseCart();
 renderPurchaseHistory();
 refreshPurchaseProducts();
 renderProducts();
 updateDashboard();
}

// ==================================
// EDIT PURCHASE
// ==================================

function editPurchase(invoice){

 const purchase=purchases.find(p=>p.invoice===invoice);

 if(!purchase){
  alert('Purchase not found!');
  return;
 }

 purchaseEditInvoice=invoice;

 const matchedSupplier=suppliers.find(s=>
  s.id===purchase.supplierId ||
  (
   s.name===purchase.supplier &&
   (!purchase.mobile || s.mobile===purchase.mobile)
  )
 );

 if(!matchedSupplier){
  alert('এই Purchase-এর Supplier খুঁজে পাওয়া যায়নি।');
  return;
 }

 document.getElementById('purchaseSupplier').value=matchedSupplier.id;

 handlePurchaseSupplierChange();

 document.getElementById('supplierMobile').value=purchase.mobile||'';
 document.getElementById('purchaseDate').value=purchase.date;
 document.getElementById('purchasePaid').value=purchase.paid;

 purchaseCart=purchase.items.map(item=>{

  const index=products.findIndex(p=>
   p.name===item.name &&
   (p.code||'')===(item.code||'')
  );

  return {
   productIndex:index,
   name:item.name,
   code:item.code||'',
   quantity:Number(item.quantity),
   price:Number(item.price)
  };
 });

 renderPurchaseCart();

 document.getElementById('purchase').style.display='block';

 window.scrollTo(0,0);

 alert('Purchase Edit Mode চালু হয়েছে।');
}

// ==================================
// VIEW PURCHASE INVOICE
// ==================================

function viewPurchaseInvoice(invoice){

 const purchase=purchases.find(p=>p.invoice===invoice);

 if(!purchase){
  alert('Invoice not found!');
  return;
 }

 const settings=JSON.parse(
  localStorage.getItem('habibShopSettings')||'{}'
 );

 const shopName=settings.name||'HABIB SMART SHOP';

 const invoiceWindow=window.open(
  '',
  '_blank',
  'width=950,height=750'
 );

 if(!invoiceWindow){
  alert('Please allow pop-ups to print invoice.');
  return;
 }

 const rows=purchase.items.map((item,i)=>`
  <tr>
   <td>${i+1}</td>
   <td>${escapeHTML(item.name)}</td>
   <td>${escapeHTML(item.code||'-')}</td>
   <td>${item.quantity}</td>
   <td>${escapeHTML(money(item.price))}</td>
   <td>${escapeHTML(money(item.total))}</td>
  </tr>
 `).join('');

 invoiceWindow.document.write(`
 <!DOCTYPE html>
 <html>
 <head>
  <title>Purchase Invoice ${escapeHTML(purchase.invoice)}</title>
  <style>
   *{box-sizing:border-box}
   body{
    font-family:Arial,sans-serif;
    background:#eef2ff;
    padding:25px;
    color:#1e293b;
   }
   .invoice{
    max-width:850px;
    margin:auto;
    background:white;
    border-radius:14px;
    overflow:hidden;
    box-shadow:0 5px 25px #0002;
   }
   .header{
    background:linear-gradient(135deg,#4338ca,#2563eb);
    color:white;
    padding:30px;
    text-align:center;
   }
   .header h2{margin:0;font-size:28px}
   .header h3{
    margin:12px 0 0;
    letter-spacing:3px;
   }
   .content{padding:30px}
   .info{
    display:flex;
    justify-content:space-between;
    gap:20px;
    flex-wrap:wrap;
    background:#f1f5f9;
    padding:20px;
    border-radius:10px;
    line-height:2;
   }
   table{
    width:100%;
    border-collapse:collapse;
    margin-top:25px;
   }
   th{
    background:#4338ca;
    color:white;
    padding:13px 8px;
   }
   td{
    border-bottom:1px solid #e2e8f0;
    padding:12px 8px;
   }
   tbody tr:nth-child(even){background:#f8fafc}
   .cards{
    display:flex;
    gap:15px;
    margin-top:25px;
   }
   .card{
    flex:1;
    padding:17px;
    border-radius:10px;
    text-align:center;
    color:white;
   }
   .total{background:#2563eb}
   .paid{background:#059669}
   .due{background:#e67e22}
   .card h2{margin:10px 0 0;font-size:21px}
   .footer{
    text-align:center;
    padding:20px;
    color:#64748b;
   }
   .actions{
    text-align:center;
    padding:0 20px 25px;
   }
   button{
    background:#4338ca;
    color:white;
    border:0;
    padding:12px 28px;
    border-radius:7px;
    font-size:15px;
    cursor:pointer;
   }
   @media print{
    body{background:white;padding:0}
    .invoice{box-shadow:none}
    .actions{display:none}
    .cards,.card,.header,th{
     -webkit-print-color-adjust:exact;
     print-color-adjust:exact;
    }
   }
   @media(max-width:600px){
    body{padding:5px}
    .content{padding:12px}
    .cards{flex-direction:column}
    table{font-size:12px}
   }
  </style>
 </head>
 <body>
  <div class="invoice">
   <div class="header">
    <h2>${escapeHTML(shopName)}</h2>
    <h3>PURCHASE INVOICE</h3>
   </div>

   <div class="content">
    <div class="info">
     <div>
      <b>Supplier Information</b><br>
      Supplier: ${escapeHTML(purchase.supplier||'-')}<br>
      Mobile: ${escapeHTML(purchase.mobile||'-')}
     </div>
     <div>
      <b>Invoice Information</b><br>
      Invoice: ${escapeHTML(purchase.invoice)}<br>
      Date: ${escapeHTML(purchase.date||'-')}
     </div>
    </div>

    <table>
     <thead>
      <tr>
       <th>SL</th>
       <th>Product</th>
       <th>Code</th>
       <th>Qty</th>
       <th>Price</th>
       <th>Total</th>
      </tr>
     </thead>
     <tbody>${rows}</tbody>
    </table>

    <div class="cards">
     <div class="card total">
      Total
      <h2>${escapeHTML(money(purchase.total))}</h2>
     </div>
     <div class="card paid">
      Paid
      <h2>${escapeHTML(money(purchase.paid))}</h2>
     </div>
     <div class="card due">
      Due
      <h2>${escapeHTML(money(purchase.due))}</h2>
     </div>
    </div>
   </div>

   <div class="footer">Thank you</div>

   <div class="actions">
    <button onclick="window.print()">Print / Save PDF</button>
   </div>
  </div>
 </body>
 </html>
 `);

 invoiceWindow.document.close();
}

// ==================================
// REFRESH PURCHASE HISTORY SUPPLIERS
// ==================================

function refreshPurchaseHistorySuppliers(){

 const select=document.getElementById('purchaseHistorySupplier');
 if(!select)return;

 const currentValue=select.value;

 select.innerHTML='<option value="">All Suppliers</option>';

 suppliers.forEach(s=>{

  const option=document.createElement('option');

  option.value=s.id;
  option.textContent=s.name;

  select.appendChild(option);
 });

 select.value=currentValue;
}

// ==================================
// RENDER PURCHASE HISTORY
// ==================================

function renderPurchaseHistory(){

 refreshPurchaseHistorySuppliers();

 const list=document.getElementById('purchaseHistory');
 const search=document.getElementById('purchaseSearch').value.toLowerCase();

 list.innerHTML='';

 const fromDate=document.getElementById('purchaseFromDate').value;
 const toDate=document.getElementById('purchaseToDate').value;
 const supplierFilter=document.getElementById('purchaseHistorySupplier').value;

 const filtered=purchases.filter(p=>{

  const invoice=(p.invoice||'').toLowerCase();
  const supplier=(p.supplier||'').toLowerCase();
  const purchaseDate=p.date||'';

  const searchMatch=
   invoice.includes(search)||
   supplier.includes(search);

  const fromMatch=!fromDate||purchaseDate>=fromDate;
  const toMatch=!toDate||purchaseDate<=toDate;

  const supplierMatch=!supplierFilter||
   String(p.supplierId||'')===supplierFilter;

  return searchMatch&&fromMatch&&toMatch&&supplierMatch;
 });

 if(filtered.length===0){
  list.innerHTML='<tr><td colspan="7" class="empty">No purchase records found</td></tr>';
  return;
 }

 filtered.forEach(p=>{

  const tr=document.createElement('tr');

  [
   p.invoice,
   p.date,
   p.supplier,
   money(p.total),
   money(p.paid),
   money(p.due)
  ].forEach(value=>{

   const td=document.createElement('td');
   td.textContent=value;
   tr.appendChild(td);
  });

  const td=document.createElement('td');

  const viewBtn=document.createElement('button');
  viewBtn.className='secondary';
  viewBtn.textContent='Invoice';

  viewBtn.onclick=()=>{
   viewPurchaseInvoice(p.invoice);
  };

  const editBtn=document.createElement('button');
  editBtn.className='primary';
  editBtn.textContent='Edit';

  editBtn.onclick=()=>{
   editPurchase(p.invoice);
  };

  const deleteBtn=document.createElement('button');
  deleteBtn.className='danger';
  deleteBtn.textContent='Delete';

  deleteBtn.onclick=()=>{
   deletePurchase(p.invoice);
  };

  td.appendChild(viewBtn);
  td.appendChild(editBtn);
  td.appendChild(deleteBtn);

  tr.appendChild(td);
  list.appendChild(tr);
 });
}

// ==================================
// EXPORT SUPPLIER PURCHASE EXCEL
// ==================================

function exportSupplierPurchaseExcel(){

 const supplierId=document.getElementById('purchaseHistorySupplier').value;

 if(!supplierId){
  alert('Please select a Supplier first!');
  return;
 }

 const fromDate=document.getElementById('purchaseFromDate').value;
 const toDate=document.getElementById('purchaseToDate').value;

 const supplier=suppliers.find(s=>String(s.id)===supplierId);

 const filtered=purchases.filter(p=>
  String(p.supplierId||'')===supplierId &&
  (!fromDate||p.date>=fromDate) &&
  (!toDate||p.date<=toDate)
 );

 if(!filtered.length){
  alert('No purchase records found!');
  return;
 }

 let csv='\uFEFFInvoice,Date,Supplier,Product,Code,Quantity,Price,Total,Paid,Due\n';

 filtered.forEach(p=>{

  (p.items||[]).forEach(item=>{

   const row=[
    p.invoice,
    p.date,
    p.supplier,
    item.name,
    item.code,
    item.quantity,
    item.price,
    item.total,
    p.paid,
    p.due
   ];

   csv+=row.map(v=>
    '"'+String(v??'').replace(/"/g,'""')+'"'
   ).join(',')+'\n';

  });
 });

 const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
 const url=URL.createObjectURL(blob);

 const a=document.createElement('a');
 a.href=url;
 a.download=(supplier?.name||'Supplier')+'_Purchase_History.csv';

 document.body.appendChild(a);
 a.click();
 a.remove();

 setTimeout(()=>URL.revokeObjectURL(url),1000);
}

// ==================================
// EXPORT SUPPLIER PURCHASE PDF
// ==================================

function exportSupplierPurchasePDF(){

 const supplierId=document.getElementById('purchaseHistorySupplier').value;

 if(!supplierId){
  alert('Please select a Supplier first!');
  return;
 }

 const fromDate=document.getElementById('purchaseFromDate').value;
 const toDate=document.getElementById('purchaseToDate').value;

 const supplier=suppliers.find(s=>String(s.id)===supplierId);

 const filtered=purchases.filter(p=>
  String(p.supplierId||'')===supplierId &&
  (!fromDate||p.date>=fromDate) &&
  (!toDate||p.date<=toDate)
 );

 if(!filtered.length){
  alert('No purchase records found!');
  return;
 }

 let rows='';
 let grandTotal=0;
 let grandPaid=0;
 let grandDue=0;

 filtered.forEach(p=>{

  (p.items||[]).forEach(item=>{

   rows+=`
    <tr>
     <td>${item.name||''}</td>
     <td>${item.code||''}</td>
     <td>${item.quantity||0}</td>
     <td>${item.price||0}</td>
     <td>${item.total||0}</td>
     <td>${p.invoice||''}</td>
     <td>${p.date||''}</td>
    </tr>`;
  });

  grandTotal+=Number(p.total)||0;
  grandPaid+=Number(p.paid)||0;
  grandDue+=Number(p.due)||0;
 });

 const win=window.open('','_blank','width=1000,height=750');

 if(!win){
  alert('Please allow pop-ups for this site!');
  return;
 }

 win.document.write(`
 <html>
 <head>
 <title>Supplier Purchase History</title>
 <style>
 body{font-family:Arial;padding:25px;color:#222}
 h2{text-align:center;color:#263b80}
 table{width:100%;border-collapse:collapse;margin-top:20px}
 th,td{border:1px solid #ccc;padding:9px;text-align:left}
 th{background:#263b80;color:white}
 .summary{display:flex;gap:15px;margin-top:20px}
 .summary div{padding:15px;background:#eee;flex:1}
 @media print{button{display:none}}
 </style>
 </head>
 <body>
 <h2>SUPPLIER PURCHASE HISTORY</h2>
 <h3>Supplier: ${supplier?.name||''}</h3>
 <p>From: ${fromDate||'All'} | To: ${toDate||'All'}</p>
 <table>
 <thead><tr>
 <th>Product</th><th>Code</th><th>Qty</th>
 <th>Price</th><th>Total</th><th>Invoice</th><th>Date</th>
 </tr></thead>
 <tbody>${rows}</tbody>
 </table>
 <div class="summary">
 <div>Total Purchase: ${grandTotal}</div>
 <div>Total Paid: ${grandPaid}</div>
 <div>Total Due: ${grandDue}</div>
 </div>
 <br>
 <button onclick="window.print()">Print / Save PDF</button>
 </body>
 </html>
 `);

 win.document.close();
}

// ==================================
// DELETE PURCHASE
// ==================================

function deletePurchase(invoice){

 const index=purchases.findIndex(p=>p.invoice===invoice);

 if(index===-1){
  alert('Purchase not found!');
  return;
 }

 const purchase=purchases[index];

 if(!confirm('এই Purchase Delete করতে চাও? Stock ও Cost পুনরায় হিসাব করা হবে।')){
  return;
 }

 // Check affected products
 for(const item of purchase.items){

  const product=products.find(p=>
   p.name===item.name &&
   (p.code||'')===(item.code||'')
  );

  if(!product){
   alert('Product not found: '+item.name);
   return;
  }

  // Check later purchases
  const laterPurchase=purchases.some((p,i)=>
   i!==index &&
   (p.date||'')>(purchase.date||'') &&
   (p.items||[]).some(pi=>
    pi.name===item.name &&
    (pi.code||'')===(item.code||'')
   )
  );

  // Check sales of this product
  const sold=sales.some(s=>
   (s.items||[]).some(si=>
    si.name===item.name &&
    (si.code||'')===(item.code||'')
   )
  );

  if(laterPurchase||sold){
   alert(
    'এই Purchase-এর পর পণ্যটির অন্য Purchase অথবা Sale হয়েছে।\n'+
    'হিসাবের নিরাপত্তার জন্য এই Purchase Delete করা যাচ্ছে না।'
   );
   return;
  }

  if(Number(product.quantity)<Number(item.quantity)){
   alert('Stock পর্যাপ্ত নেই। Purchase Delete করা যাচ্ছে না।');
   return;
  }
 }

 // Restore stock and cost
 purchase.items.forEach(item=>{

  const product=products.find(p=>
   p.name===item.name &&
   (p.code||'')===(item.code||'')
  );

  const oldQty=Number(product.quantity)||0;

  const oldValue=Number(product.stockValue)||
   (oldQty*(Number(product.avgPurchaseCost)||0));

  const removeQty=Number(item.quantity)||0;
  const removeValue=removeQty*(Number(item.price)||0);

  const newQty=oldQty-removeQty;
  const newValue=Math.max(0,oldValue-removeValue);

  product.quantity=newQty;
  product.stockValue=newValue;

  product.avgPurchaseCost=newQty>0
   ?newValue/newQty
   :0;

  product.purchase=product.avgPurchaseCost;
 });

 purchases.splice(index,1);

 saveProducts();
 savePurchases();

 renderProducts();
 renderPurchaseHistory();
 refreshPurchaseProducts();
 updateDashboard();

 alert('Purchase Deleted Successfully!');
}

// ========================================
// PRODUCT PURCHASE COST HISTORY REPORT
// ========================================

function filterPurchaseCostProducts(){

 const search=document.getElementById('purchaseCostProductSearch').value.toLowerCase().trim();

 const list=document.getElementById('purchaseCostProductList');
 const panel=document.getElementById('purchaseCostProductOptions');

 list.innerHTML='';

 const matchedProducts=products
  .map((p,index)=>({p,index}))
  .filter(({p})=>
   String(p.name||'').toLowerCase().includes(search) ||
   String(p.code||'').toLowerCase().includes(search)
  );

 if(matchedProducts.length===0){

  list.innerHTML='<div style="padding:10px;">No product found!</div>';

 }else{

  matchedProducts.forEach(({p,index})=>{

   const option=document.createElement('div');

   option.textContent=p.name+' ('+(p.code||'No Code')+')';
   option.style.padding='10px';
   option.style.cursor='pointer';
   option.style.borderBottom='1px solid #ddd';

   option.onclick=()=>{

    document.getElementById('purchaseCostProductSelect').value=String(index);

    document.getElementById('purchaseCostDropdownText').textContent=
     p.name+' ('+(p.code||'No Code')+')';

    panel.style.display='none';

    renderProductPurchaseCostReport();
   };

   list.appendChild(option);
  });
 }
}

function showPurchaseCostProductOptions(){

 const panel=document.getElementById('purchaseCostProductOptions');

 if(panel.style.display==='block'){
  panel.style.display='none';
  return;
 }

 // Original index.html Event Listener
 document.addEventListener('keydown', function(event){

  if(event.key !== 'Enter') return;

  const loginScreen = document.getElementById('loginScreen');

  if(!loginScreen) return;

  const isVisible = window.getComputedStyle(loginScreen).display !== 'none';

  if(!isVisible) return;

  event.preventDefault();
  event.stopPropagation();

  loginUser();

 }, true);

 document.getElementById('purchaseCostProductSearch').value='';

 panel.style.display='block';

 filterPurchaseCostProducts();
}

function renderProductPurchaseCostReport(){

 const select=document.getElementById('purchaseCostProductSelect');
 const index=select.value;

 const history=document.getElementById('productPurchaseCostHistory');

 history.innerHTML='';

 if(index===''){

  history.innerHTML=
   '<tr><td colspan="6" class="empty">Select a product to view purchase history.</td></tr>';

  document.getElementById('costReportTotalQty').textContent='0';
  document.getElementById('costReportTotalCost').textContent=money(0);
  document.getElementById('costReportAverageCost').textContent=money(0);
  document.getElementById('costReportCurrentAvg').textContent=money(0);

  return;
 }

 const product=products[Number(index)];

 if(!product) return;

 let totalQty=0;
 let totalCost=0;
 let recordCount=0;

 purchases.forEach(p=>{

  (p.items||[]).forEach(item=>{

   if(
    item.name===product.name &&
    (item.code||'')===(product.code||'')
   ){

    const qty=Number(item.quantity)||0;
    const price=Number(item.price)||0;
    const cost=Number(item.total);

    const itemTotal=Number.isFinite(cost)
     ?cost
     :qty*price;

    totalQty+=qty;
    totalCost+=itemTotal;
    recordCount++;

    const tr=document.createElement('tr');

    const values=[
     p.supplier||'',
     p.invoice||'',
     p.date||'',
     qty,
     money(price),
     money(itemTotal)
    ];

    values.forEach(value=>{

     const td=document.createElement('td');
     td.textContent=value;
     tr.appendChild(td);

    });

    history.appendChild(tr);
   }

  });

 });

 if(recordCount===0){

  history.innerHTML=
   '<tr><td colspan="6" class="empty">No purchase history found.</td></tr>';
 }

 const averageCost=totalQty>0
  ?totalCost/totalQty
  :0;

 let lastPurchaseCost=0;
 let latestPurchaseDate=-Infinity;
 let latestInvoiceTime=-Infinity;

 purchases.forEach(p=>{

  (p.items||[]).forEach(item=>{

   if(
    item.name===product.name &&
    (item.code||'')===(product.code||'')
   ){

    const purchaseDate=Date.parse(p.date)||0;

    const invoiceTime=
     Number(String(p.invoice||'').match(/\d+/)?.[0])||0;

    if(
     purchaseDate>latestPurchaseDate ||
     (
      purchaseDate===latestPurchaseDate &&
      invoiceTime>latestInvoiceTime
     )
    ){

     latestPurchaseDate=purchaseDate;
     latestInvoiceTime=invoiceTime;
     lastPurchaseCost=Number(item.price)||0;

    }

   }

  });

 });

 document.getElementById('costReportTotalQty').textContent=totalQty;

 document.getElementById('costReportTotalCost').textContent=
  money(totalCost);

 document.getElementById('costReportAverageCost').textContent=
  money(averageCost);

 document.getElementById('costReportCurrentAvg').textContent=
  money(lastPurchaseCost);
}

// Initialize Product Dropdown
filterPurchaseCostProducts();

// ========================================
// END PRODUCT PURCHASE COST HISTORY REPORT
// ========================================

// Original index.html Login Enter Key Listener
document.addEventListener('keydown', function(event){

 if(event.key === 'Enter'){

  const loginScreen = document.getElementById('loginScreen');
  const loginForm = document.getElementById('loginForm');

  if(
   loginScreen &&
   loginScreen.style.display !== 'none' &&
   loginForm &&
   loginForm.style.display !== 'none'
  ){

   event.preventDefault();
   loginUser();

  }

 }

});
