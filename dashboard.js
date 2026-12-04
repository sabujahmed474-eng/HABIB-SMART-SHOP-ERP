
function updateDashboard(){

 document.getElementById('totalProducts').textContent=products.length;

 document.getElementById('totalStock').textContent=
  products.reduce((sum,p)=>sum+Number(p.quantity||0),0);

 const services=JSON.parse(localStorage.getItem('habibServices')||'[]');

 // PRODUCT SALES
 const todayProductSales=sales.filter(s=>s.date===today())
  .reduce((sum,s)=>sum+Number(s.total||0),0);

 const totalProductSales=sales.reduce(
  (sum,s)=>sum+Number(s.total||0),0
 );

 // PRODUCT PURCHASE COST - SOLD PRODUCTS ONLY
 let missingCostItems=0;

 const productCost=sales.reduce((sum,s)=>{

  const cost=(s.items||[]).reduce((itemSum,item)=>{

   if(item.purchase===undefined||item.purchase===null||item.purchase===''){
    missingCostItems++;
    return itemSum;
   }

   return itemSum+
    Number(item.purchase)*Number(item.quantity||0);

  },0);

  return sum+cost;

 },0);

 const productGrossProfit=sales.reduce((sum,s)=>{

  const profit=(s.items||[]).reduce((itemSum,item)=>{

   if(item.purchase===undefined||item.purchase===null||item.purchase===''){
    return itemSum;
   }

   return itemSum+
    (Number(item.price||0)-Number(item.purchase))*
    Number(item.quantity||0);

  },0);

  return sum+profit-Number(s.discount||0);

 },0);

 // SERVICE INCOME AND MATERIAL COST
 const serviceIncome=services.reduce(
  (sum,s)=>sum+Number(s.total??s.totalCharge??s.charge??0),
  0
 );

 const todayServiceIncome=services
  .filter(s=>s.date===today())
  .reduce(
   (sum,s)=>sum+Number(s.total??s.totalCharge??s.charge??0),
   0
  );

 const serviceMaterialCost=services.reduce(
  (sum,s)=>sum+Number(s.materialCost||0),
  0
 );

 // PURCHASE INVESTMENT
 const purchaseInvestment=productCost+serviceMaterialCost;

 // TOTAL INCOME
 const totalSales=totalProductSales+serviceIncome;
 const todayTotal=todayProductSales+todayServiceIncome;

 // CURRENT MONTH RAW MATERIAL COST
 const currentMonth = new Date().toISOString().slice(0,7);

 const monthlyRawMaterialCost = expenses
  .filter(e =>
   e.category === 'Raw Material' &&
   (e.date || '').startsWith(currentMonth)
  )
  .reduce((sum,e)=>sum+Number(e.amount||0),0);

 // OTHER EXPENSES
 const totalExpenses=expenses.reduce(
  (sum,e)=>sum+Number(e.amount||0),0
 );

 const totalDue=
  sales.reduce((sum,s)=>sum+Number(s.due||0),0)+
  services.reduce((sum,s)=>sum+Number(s.due||0),0);

 // COMBINED PROFIT
 const grossProfit=
  productGrossProfit+
  services.reduce(
   (sum,s)=>sum+
    Number(s.total??s.totalCharge??s.charge??0)-
    Number(s.materialCost||0),
   0
  );

 const netProfit=grossProfit-totalExpenses;

 // DASHBOARD DISPLAY
 document.getElementById('todaySales').textContent=money(todayTotal);
 document.getElementById('totalDue').textContent=money(totalDue);
 document.getElementById('totalSales').textContent=money(totalSales);
 document.getElementById('dashboardExpenses').textContent=money(totalExpenses);

 document.getElementById('grossProfit').textContent=
  missingCostItems>0?'অসম্পূর্ণ':money(grossProfit);

 document.getElementById('netProfit').textContent=
  missingCostItems>0?'অসম্পূর্ণ':money(netProfit);

 const investmentCard=document.getElementById('purchaseInvestment');

 if(investmentCard){
  investmentCard.textContent=money(purchaseInvestment);
 }

 // SERVICE DASHBOARD CARDS
 const totalServiceProfit=services.reduce(
  (sum,s)=>sum+
   Number(s.profit??(
    Number(s.total??s.totalCharge??s.charge??0)-
    Number(s.materialCost||0)
   )),
  0
 );

 document.getElementById('totalServiceProfit').textContent=
  money(totalServiceProfit);

 document.getElementById('totalServiceMaterialCost').textContent=
  money(serviceMaterialCost);

 // MONTHLY RAW MATERIAL DASHBOARD CARD
 document.getElementById('monthlyRawMaterialCost').textContent =
  money(monthlyRawMaterialCost);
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

   if(p.invoice===purchase.invoice) return false;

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

 } // affectedItems loop শেষ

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