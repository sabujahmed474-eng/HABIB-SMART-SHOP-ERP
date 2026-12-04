// ==================================
// SALES PRODUCT SELECT
// ==================================

function refreshProductOptions(){
 const select=document.getElementById('saleProduct');
 const oldValue=select.value;
 select.innerHTML='<option value="">Select a product</option>';

 products.forEach((p,i)=>{
  const option=document.createElement('option');
  option.value=i;
  option.textContent=p.name+' ('+p.code+') - Stock: '+p.quantity;
  select.appendChild(option);
 });

 if(oldValue!==''&&products[Number(oldValue)])select.value=oldValue;
}

document.getElementById('saleProduct').addEventListener('change',function(){
 const i=this.value;
 if(i===''){
  document.getElementById('availableStock').value='';
  document.getElementById('salePrice').value='';
  return;
 }
 const p=products[Number(i)];
 document.getElementById('availableStock').value=p.quantity;
 document.getElementById('salePrice').value=p.selling;
});

// ==================================
// SALES CART
// ==================================

function addToCart(){
 const productIndex=document.getElementById('saleProduct').value;
 const qty=Number(document.getElementById('saleQuantity').value);
 const price=Number(document.getElementById('salePrice').value);

 if(productIndex===''){alert('প্রথমে একটি পণ্য নির্বাচন করুন।');return;}
 if(!Number.isInteger(qty)||qty<1){alert('সঠিক Quantity দিন।');return;}
 if(!Number.isFinite(price)||price<0){alert('সঠিক Selling Price দিন।');return;}

 const product=products[Number(productIndex)];
 if(!product){alert('পণ্যটি পাওয়া যায়নি।');return;}

 const existing=cart.find(item=>item.productIndex===Number(productIndex));
 const alreadyInCart=existing?existing.quantity:0;

 let oldQty=0;

if(saleEditInvoice){
 const editingSale=sales.find(s=>s.invoice===saleEditInvoice);

 if(editingSale){
  oldQty=(editingSale.items||[])
   .filter(item=>
    (item.code&&item.code===product.code)||
    (!item.code&&item.name===product.name)
   )
   .reduce((sum,item)=>sum+Number(item.quantity||0),0);
 }
}

const availableStock=Number(product.quantity)+oldQty;

if(alreadyInCart+qty>availableStock){
 alert('পর্যাপ্ত Stock নেই! Available Stock: '+availableStock);
 return;
}

 if(existing){
  existing.quantity+=qty;
  existing.price=price;
 }else{
  cart.push({
   productIndex:Number(productIndex),
   name:product.name,
   code:product.code,
   quantity:qty,
   price:price,
   unitCost:Number(product.avgPurchaseCost)||Number(product.purchase)||0
});
 }

 document.getElementById('saleQuantity').value=1;
 renderCart();
}

function renderCart(){
 const list=document.getElementById('cartList');
 list.innerHTML='';

 if(cart.length===0){
  list.innerHTML='<tr><td colspan="5" class="empty">কোনো পণ্য যোগ করা হয়নি</td></tr>';
 }else{
  cart.forEach((item,index)=>{
   const tr=document.createElement('tr');
   [item.name,item.quantity,money(item.price),money(item.quantity*item.price)].forEach(v=>{
    const td=document.createElement('td');
    td.textContent=v;
    tr.appendChild(td);
   });

   const td=document.createElement('td');
   const btn=document.createElement('button');
   btn.className='danger';
   btn.textContent='Remove';
   btn.onclick=()=>removeCartItem(index);
   td.appendChild(btn);
   tr.appendChild(td);
   list.appendChild(tr);
  });
 }
 updateSaleSummary();
}

function removeCartItem(index){
 cart.splice(index,1);
 renderCart();
}

function clearCart(){
 if(cart.length===0)return;
 if(confirm('আপনি কি Cart খালি করতে চান?')){
  cart=[];
  document.getElementById('discountAmount').value=0;
document.querySelectorAll(
 '.payment-options input[type="checkbox"]'
).forEach(box=>{
 box.checked=false;
});

document.getElementById('paymentInputs').innerHTML='';

document.getElementById('paidAmount').value='0.00';
document.getElementById('dueAmount').value='0.00';
document.getElementById('paidAmount').value=0;
  renderCart();
 }
}

function getCartTotal(){
 return cart.reduce((sum,item)=>sum+item.quantity*item.price,0);
}



function renderPaymentInputs(){

 const selected=[...document.querySelectorAll(
  '.payment-options input[type="checkbox"]:checked'
 )];

 const container=document.getElementById('paymentInputs');

 const oldValues={};

 container.querySelectorAll('input').forEach(input=>{
  oldValues[input.dataset.method]=input.value;
 });

 container.innerHTML='';

 selected.forEach(box=>{

  const method=box.value;
  const key=method.toLowerCase();

  const row=document.createElement('div');
  row.className='payment-input-row';

  const label=document.createElement('label');
  label.textContent=method+' Amount (৳)';

  const input=document.createElement('input');
  input.type='number';
  input.min='0';
  input.step='0.01';
  input.placeholder='Enter amount';
  input.dataset.method=key;
  input.id='paymentAmount_'+key;
  input.value=oldValues[key]||'0';
  input.oninput=updateSaleSummary;

  row.appendChild(label);
  row.appendChild(input);

  container.appendChild(row);
 });

 updateSaleSummary();
}


function updateSaleSummary(){

 const subtotal=getCartTotal();

 const discount=Number(
  document.getElementById('discountAmount').value
 )||0;

 const total=Math.max(0,subtotal-discount);

 let paid=0;

 document.querySelectorAll(
  '#paymentInputs input'
 ).forEach(input=>{
  paid+=Number(input.value)||0;
 });

 const due=Math.max(0,total-paid);

 document.getElementById('cartSubtotal').textContent=money(subtotal);

 document.getElementById('cartTotal').textContent=money(total);

 document.getElementById('paidAmount').value=paid.toFixed(2);

 document.getElementById('dueAmount').value=due.toFixed(2);
}

// ==================================
// COMPLETE SALE
// ==================================

function renderSaleCustomerOptions(){

 const select=document.getElementById('saleCustomerSelect');

 select.innerHTML='<option value="">Select Customer (Optional)</option>';

 customers.forEach((customer,index)=>{
  const option=document.createElement('option');
  option.value=index;
  option.textContent=customer.name;
  select.appendChild(option);
 });

}

function selectSaleCustomer(){

 const select=document.getElementById('saleCustomerSelect');
 const index=select.value;

 if(index==='')return;

 const customer=customers[Number(index)];

 if(!customer)return;

 document.getElementById('saleCustomer').value=customer.name||'';
 document.getElementById('saleCustomerMobile').value=customer.mobile||'';
 document.getElementById('saleCustomerAddress').value=customer.address||'';

}



function completeSale(){

 if(cart.length===0){
  alert('Cart-এ কোনো পণ্য নেই!');
  return;
 }

 const subtotal=getCartTotal();

 const discount=Number(
  document.getElementById('discountAmount').value
 )||0;

 if(!Number.isFinite(discount)||discount<0){
  alert('সঠিক Discount Amount দিন।');
  return;
 }

 if(discount>subtotal){
  alert('Discount Subtotal-এর বেশি হতে পারবে না।');
  return;
 }

 const total=subtotal-discount;

 const paymentMethods=[];
 const payments={
  cash:0,
  bkash:0,
  nagad:0,
  bank:0,
  card:0,
  rocket:0
 };

 let paid=0;

 document.querySelectorAll(
  '.payment-options input[type="checkbox"]:checked'
 ).forEach(box=>{

  const method=box.value;
  const key=method.toLowerCase();

  const input=document.getElementById(
   'paymentAmount_'+key
  );

  const amount=input?Number(input.value):0;

  if(!Number.isFinite(amount)||amount<0){
   paymentMethods.push({
    method,
    amount:NaN
   });
   return;
  }

  payments[key]=amount;

  paymentMethods.push({
   method,
   amount
  });

  paid+=amount;
 });

 if(paymentMethods.some(p=>!Number.isFinite(p.amount))){
  alert('সঠিক Payment Amount দিন।');
  return;
 }

 if(paid>total){
  alert('Total Paid Grand Total-এর বেশি হতে পারবে না।');
  return;
 }

 const editingIndex=saleEditInvoice
  ?sales.findIndex(s=>s.invoice===saleEditInvoice)
  :-1;

 if(saleEditInvoice&&editingIndex===-1){
  alert('পুরোনো বিক্রির তথ্য পাওয়া যায়নি!');
  return;
 }

 const oldSale=editingIndex>=0?sales[editingIndex]:null;

 for(const item of cart){

  const p=products[item.productIndex];

  if(!p){
   alert('পণ্যটি পাওয়া যায়নি: '+item.name);
   return;
  }

  const oldQty=oldSale
   ?oldSale.items
    .filter(oldItem=>
     (item.code&&oldItem.code&&item.code===oldItem.code)||
     (!item.code&&oldItem.name===item.name)
    )
    .reduce((sum,oldItem)=>sum+Number(oldItem.quantity),0)
   :0;

  const available=Number(p.quantity)+oldQty;

  if(available<item.quantity){
   alert('পর্যাপ্ত Stock নেই! '+item.name+' Available Stock: '+available);
   refreshProductOptions();
   return;
  }
 }

 const date=document.getElementById('saleDate').value;

 const customer=
  document.getElementById('saleCustomer').value.trim()||
  'Walk-in Customer';

 const customerMobile=
  document.getElementById('saleCustomerMobile').value.trim();

 const customerAddress=
  document.getElementById('saleCustomerAddress').value.trim();

 const invoice=saleEditInvoice||('INV-'+Date.now());

 const sale={
  invoice,
  date,
  customer,
  customerMobile,
  customerAddress,

  items:cart.map(item=>({
   name:item.name,
   code:item.code,
   quantity:item.quantity,
   price:item.price,
   unitCost:Number(item.unitCost)||0,
   purchase:Number(item.unitCost)||0,
   total:item.quantity*item.price,
   costTotal:item.quantity*(Number(item.unitCost)||0)
})),

  subtotal,
  discount,

  payments,
  paymentMethods,

  total,
  paid,
  due:total-paid,

  createdAt:editingIndex>=0
   ?sales[editingIndex].createdAt
   :new Date().toISOString()
 };

 // পুরোনো বিক্রির Stock ফেরত দেওয়া
 if(editingIndex>=0){

  oldSale.items.forEach(oldItem=>{

   const product=products.find(p=>
    (oldItem.code&&p.code===oldItem.code)||
    (!oldItem.code&&p.name===oldItem.name)
   );

   if(product){
    product.quantity=
     Number(product.quantity)+Number(oldItem.quantity);
   }
  });
 }

 // নতুন বিক্রির Stock কমানো
 cart.forEach(item=>{
  products[item.productIndex].quantity=
   Number(products[item.productIndex].quantity)-item.quantity;
 });

 if(editingIndex>=0){
  sales[editingIndex]=sale;
  alert('Sale Updated Successfully!\nInvoice: '+invoice);
 }else{
  sales.unshift(sale);
  alert('Sale Completed Successfully!\nInvoice: '+invoice);
 }

 saleEditInvoice=null;

 saveProducts();
 saveSales();

 cart=[];

 document.getElementById('saleCustomer').value='';
 document.getElementById('saleCustomerMobile').value='';
 document.getElementById('saleCustomerAddress').value='';
 document.getElementById('saleCustomerSelect').value='';
 document.getElementById('discountAmount').value=0;

 document.querySelectorAll(
  '.payment-options input[type="checkbox"]'
 ).forEach(box=>box.checked=false);

 document.getElementById('paymentInputs').innerHTML='';

 document.getElementById('paidAmount').value=0;
 document.getElementById('saleDate').value=today();
 document.getElementById('saleQuantity').value=1;
 document.getElementById('saleProduct').value='';
 document.getElementById('salePrice').value='';
 document.getElementById('availableStock').value='';

 renderCart();
 renderSalesHistory();
 refreshProductOptions();
 renderProducts();
 updateDashboard();
}

// ==================================
// SALES HISTORY
// ==================================

function editSale(invoice){

 const sale=sales.find(s=>s.invoice===invoice);
 if(!sale)return;

 if(saleEditInvoice){
  alert('আগে চলমান Edit সম্পন্ন বা বাতিল করুন।');
  return;
 }

 const saleItems=sale.items||[];

 const newCart=saleItems.map(item=>{

  const productIndex=products.findIndex(p=>
   (item.code&&p.code===item.code)||
   (!item.code&&p.name===item.name)
  );

  if(productIndex===-1)return null;

  return {
   productIndex,
   name:products[productIndex].name,
   code:products[productIndex].code,
   quantity:Number(item.quantity),
   price:Number(item.price),
   purchase:Number(item.purchase||0)
  };
 });

 if(newCart.some(item=>item===null)){
  alert('এই বিক্রির কোনো পণ্য বর্তমানে Product List-এ নেই।');
  return;
 }

 saleEditInvoice=sale.invoice;
 cart=newCart;

 document.getElementById('saleCustomer').value=sale.customer||'';
 document.getElementById('saleCustomerMobile').value=sale.customerMobile||'';
 document.getElementById('saleCustomerAddress').value=sale.customerAddress||'';
 document.getElementById('saleDate').value=sale.date||today();

 document.getElementById('discountAmount').value=sale.discount||0;

 const payments=sale.payments||{
  cash:Number(sale.paid)||0
 };

 // পুরোনো Payment Selection পরিষ্কার
 document.querySelectorAll(
  '.payment-options input[type="checkbox"]'
 ).forEach(box=>box.checked=false);

 // নতুন Payment Methods নির্বাচন
 let selectedMethods=[];

 if(Array.isArray(sale.paymentMethods)&&sale.paymentMethods.length){

  selectedMethods=sale.paymentMethods.map(p=>p.method);

 }else{

  selectedMethods=Object.keys(payments)
   .filter(key=>Number(payments[key])>0)
   .map(key=>{
    const names={
     cash:'Cash',
     bkash:'bKash',
     nagad:'Nagad',
     bank:'Bank',
     card:'Card',
     rocket:'Rocket'
    };
    return names[key];
   })
   .filter(Boolean);
 }

 if(selectedMethods.length===0&&Number(sale.paid)>0){
  selectedMethods=['Cash'];
 }

 document.querySelectorAll(
  '.payment-options input[type="checkbox"]'
 ).forEach(box=>{
  box.checked=selectedMethods.includes(box.value);
 });

 // নির্বাচিত Method-এর Input তৈরি
 renderPaymentInputs();

 // পুরোনো Payment Amount বসানো
 selectedMethods.forEach(method=>{

  const key=method.toLowerCase();

  const input=document.getElementById(
   'paymentAmount_'+key
  );

  if(input){
   input.value=Number(payments[key]||0).toFixed(2);
  }
 });

 renderCart();
 updateSaleSummary();

 alert('পুরোনো বিক্রির তথ্য Edit করার জন্য লোড হয়েছে। পরিবর্তন শেষে Complete Sale চাপুন।');
}

function deleteSale(invoice){
 const index=sales.findIndex(s=>s.invoice===invoice);

 if(index===-1){
  alert('বিক্রির তথ্য পাওয়া যায়নি!');
  return;
 }

 if(!confirm('আপনি কি এই বিক্রিটি Delete করতে চান? Stock আগের অবস্থায় ফিরে যাবে।')){
  return;
 }

 const sale=sales[index];

 // বিক্রিত পণ্য Stock-এ ফেরত দেওয়া
 (sale.items||[]).forEach(item=>{
  const product=products.find(p=>
   (item.code&&p.code===item.code)||
   (!item.code&&p.name===item.name)
  );

  if(product){
   product.quantity=
    Number(product.quantity)+Number(item.quantity);
  }
 });

 // বিক্রি Delete
 sales.splice(index,1);

 saveProducts();
 saveSales();

 renderSalesHistory();
 refreshProductOptions();
 renderProducts();
 updateDashboard();

 alert('বিক্রিটি সফলভাবে Delete হয়েছে এবং Stock ফেরত দেওয়া হয়েছে।');
}

function renderSalesHistory(){
 const list=document.getElementById('salesHistory');
 const search=document.getElementById('salesSearch').value.toLowerCase();
 list.innerHTML='';

 const filtered=sales.filter(s=>
  s.invoice.toLowerCase().includes(search)||
  s.customer.toLowerCase().includes(search)
 );

 if(filtered.length===0){
  list.innerHTML='<tr><td colspan="7" class="empty">কোনো বিক্রির তথ্য পাওয়া যায়নি</td></tr>';
  return;
 }

 filtered.forEach(s=>{
  const tr=document.createElement('tr');
  [s.invoice,s.date,s.customer,money(s.total),money(s.paid),money(s.due)].forEach(v=>{
   const td=document.createElement('td');
   td.textContent=v;
   tr.appendChild(td);
  });

  const td=document.createElement('td');

 // Invoice Button
 const invoiceBtn=document.createElement('button');
 invoiceBtn.className='secondary';
 invoiceBtn.textContent='Invoice';
 invoiceBtn.onclick=()=>viewSale(s.invoice);
 td.appendChild(invoiceBtn);

 // Edit Button
 const editBtn=document.createElement('button');
 editBtn.className='secondary';
 editBtn.textContent='Edit';
 editBtn.style.marginLeft='5px';
 editBtn.onclick=()=>editSale(s.invoice);
 td.appendChild(editBtn);

 // Delete Button
 const deleteBtn=document.createElement('button');
 deleteBtn.className='danger';
 deleteBtn.textContent='Delete';
 deleteBtn.style.marginLeft='5px';
 deleteBtn.onclick=()=>deleteSale(s.invoice);
 td.appendChild(deleteBtn);

 tr.appendChild(td);
  list.appendChild(tr);
 });
}

function viewSale(invoice){

 const sale=sales.find(s=>s.invoice===invoice);
 if(!sale)return;

 const settings=JSON.parse(
  localStorage.getItem('habibShopSettings')||'{}'
 );

 const shopName=settings.name||'Habib Smart Shop';
 const phone=settings.phone||'';
 const email=settings.email||'';
 const address=settings.address||'';
 const footer=settings.footer||'Thank you for shopping with us!';
 const logo=settings.logo||'';

 const subtotal=(sale.items||[]).reduce(
  (sum,item)=>sum+
   Number(item.price)*Number(item.quantity),0
 );

 const discount=Number(sale.discount)||0;
 const payments=sale.payments||{};

 // PAYMENT METHOD ROWS
 let paymentRows='';

 if(Array.isArray(sale.paymentMethods)&&sale.paymentMethods.length){

  sale.paymentMethods.forEach(payment=>{

   if(Number(payment.amount)>0){
    paymentRows+=`
     <tr class="payment-row">
      <td>${escapeHTML(payment.method)}</td>
      <td>${escapeHTML(money(payment.amount))}</td>
     </tr>
    `;
   }

  });

 }else{

  const paymentMethods=[
   ['Cash',payments.cash],
   ['bKash',payments.bkash],
   ['Nagad',payments.nagad],
   ['Bank',payments.bank],
   ['Card',payments.card],
   ['Rocket',payments.rocket]
  ];

  paymentMethods.forEach(([method,amount])=>{

   if(Number(amount)>0){
    paymentRows+=`
     <tr class="payment-row">
      <td>${escapeHTML(method)}</td>
      <td>${escapeHTML(money(amount))}</td>
     </tr>
    `;
   }

  });

 }

 if(!sale.payments&&Number(sale.paid)>0){
  paymentRows+=`
   <tr class="payment-row">
    <td>Previous Payment</td>
    <td>${escapeHTML(money(sale.paid))}</td>
   </tr>
  `;
 }

 // PRODUCT ROWS
 let rows='';

 (sale.items||[]).forEach((item,index)=>{

  const total=Number(item.price)*Number(item.quantity);

  rows+=`
   <tr>
    <td class="sl">${index+1}</td>
    <td class="product-name">${escapeHTML(item.name)}</td>
    <td class="quantity">${Number(item.quantity)}</td>
    <td class="price">${escapeHTML(money(item.price))}</td>
    <td class="amount">${escapeHTML(money(total))}</td>
   </tr>
  `;

 });

 const invoiceWindow=window.open(
  '',
  '_blank',
  'width=1000,height=850'
 );

 if(!invoiceWindow){
  alert('Please allow pop-ups to view invoice.');
  return;
 }

 invoiceWindow.document.write(`
 <!DOCTYPE html>
 <html>
 <head>
  <meta charset="UTF-8">
  <title>Cash Memo - ${escapeHTML(sale.invoice)}</title>

  <style>

   *{
    box-sizing:border-box;
   }

   :root{
    --brand-blue:#2362A1;
    --brand-red:#EE4037;
    --brand-dark:#404040;
    --brand-light:#BBD9F2;
    --brand-border:#8A9BAC;
   }

   body{
    font-family:Arial,sans-serif;
    padding:20px;
    color:var(--brand-dark);
    background:#fff;
   }

   .invoice{
    max-width:950px;
    margin:auto;
    border:2px solid var(--brand-blue);
    padding:15px;
    position:relative;
    overflow:hidden;
    background:#fff;
   }

   /* SHOP HEADER */

   .header{
    display:grid;
    grid-template-columns:150px 1fr;
    align-items:center;
    gap:15px;
    border-bottom:5px double var(--brand-blue);
    padding-bottom:15px;
   }

   .header-logo{
    text-align:center;
   }

   .header-logo img{
    width:135px;
    height:125px;
    object-fit:contain;
   }

   .header-shop{
    text-align:center;
   }

   .header-shop h1{
    color:var(--brand-blue);
    font-size:42px;
    margin:0 0 5px;
    font-weight:800;
   }

   .tagline{
    color:var(--brand-dark);
    font-size:19px;
    font-weight:bold;
    font-style:italic;
    margin-bottom:12px;
   }

   .contact-bar{
    background:var(--brand-blue);
    color:white;
    padding:10px;
    border-radius:25px;
    font-size:13px;
    display:flex;
    justify-content:center;
    flex-wrap:wrap;
    gap:15px;
   }

   /* CASH MEMO TITLE */

   .memo-title{
    text-align:center;
    margin:17px auto;
   }

   .memo-title span{
    display:inline-block;
    background:var(--brand-blue);
    color:white;
    padding:9px 45px;
    border-radius:8px;
    border-bottom:4px solid var(--brand-red);
    font-size:30px;
    font-weight:bold;
   }

   /* INVOICE AND CUSTOMER DETAILS */

   .info{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:20px;
    margin:15px 0 20px;
    align-items:center;
   }

   .invoice-details{
    font-size:18px;
    line-height:2;
    color:var(--brand-dark);
   }

   .customer-box{
    border:1.5px solid var(--brand-blue);
    border-radius:10px;
    overflow:hidden;
    background:#fff;
    box-shadow:0 2px 6px rgba(35,98,161,0.10);
   }

   .customer-box h3{
    background:var(--brand-blue);
    color:#fff;
    text-align:left;
    padding:11px 15px;
    margin:0;
    font-size:17px;
    font-weight:700;
    border-left:5px solid var(--brand-red);
   }

   .customer-content{
    padding:12px 15px;
    font-size:14px;
    line-height:2;
    color:var(--brand-dark);
    overflow-wrap:anywhere;
   }

   .customer-content div{
    border-bottom:1px solid #E5EAF0;
    padding:3px 0;
   }

   .customer-content div:last-child{
    border-bottom:0;
   }

   .customer-content b{
    display:inline-block;
    min-width:75px;
    color:var(--brand-blue);
    font-weight:700;
   }

   /* PRODUCT TABLE AND LEFT WATERMARK */

   .invoice-frame{
    position:relative;
    border:5px double var(--brand-blue);
    padding:5px;
    overflow:hidden;
   }

   .invoice-frame::before{
    content:"";
    position:absolute;
    top:0;
    left:8%;
    width:37%;
    height:100%;
    background-image:var(--shop-watermark);
    background-repeat:no-repeat;
    background-position:center;
    background-size:75%;
    opacity:0.12;
    pointer-events:none;
    z-index:0;
   }

   .product-table{
    position:relative;
    z-index:1;
    width:100%;
    table-layout:fixed;
    border-collapse:collapse;
   }

   .product-table th,
   .product-table td{
    border:1px solid var(--brand-border);
    padding:11px 8px;
    text-align:center;
    font-size:15px;
    overflow-wrap:anywhere;
    background:rgba(255,255,255,0.88);
    color:var(--brand-dark);
   }

   .product-table thead th{
    background:var(--brand-blue);
    color:white;
    font-size:17px;
    font-weight:bold;
    padding:15px 5px;
    border:1px solid var(--brand-blue);
    border-bottom:3px solid var(--brand-red);
   }

   .product-table .sl{
    width:8%;
   }

   .product-table .product-name{
    width:37%;
    text-align:left;
    padding-left:15px;
   }

   .product-table .quantity{
    width:18%;
   }

   .product-table .price{
    width:18%;
   }

   .product-table .amount{
    width:19%;
   }

   .product-table tbody tr{
    height:45px;
   }

   /* SUMMARY */

   .summary-area{
    position:relative;
    display:flex;
    align-items:flex-end;
    min-height:285px;
    border-top:2px solid var(--brand-blue);
    margin-top:5px;
    overflow:hidden;
   }

   .summary-watermark-space{
    display:none;
   }

   .summary-table{
    position:relative;
    z-index:1;
    width:56%;
    margin-left:auto;
    border-collapse:collapse;
    align-self:flex-end;
   }

   .summary-table td{
    border:1px solid var(--brand-border);
    padding:9px 10px;
    font-size:15px;
    background:#fff;
    color:var(--brand-dark);
   }

   .summary-table td:last-child{
    text-align:right;
    white-space:nowrap;
   }

   .summary-table .grand-total td{
    background:var(--brand-blue);
    color:white;
    font-size:19px;
    font-weight:bold;
   }

   .summary-table .payment-row td{
    background:#fff;
   }

   .summary-table .paid td{
    background:var(--brand-light);
    font-weight:bold;
   }

   .summary-table .due td{
    background:#FCE9E7;
    font-size:19px;
    font-weight:bold;
    color:#B42318;
    border-top:2px solid var(--brand-red);
   }

   /* SIGNATURE AREA */

   .signature-area{
    display:grid;
    grid-template-columns:1fr 1.5fr 1fr;
    align-items:end;
    gap:15px;
    margin:45px 0 25px;
   }

   .signature{
    text-align:center;
    font-size:14px;
    color:var(--brand-dark);
   }

   .signature-line{
    border-bottom:1px solid var(--brand-blue);
    height:35px;
    margin-bottom:7px;
   }

   .thank-you{
    background:var(--brand-blue);
    color:white;
    padding:12px;
    border-radius:30px;
    border-bottom:4px solid var(--brand-red);
    text-align:center;
    font-size:17px;
    font-weight:bold;
    font-style:italic;
   }

   .shop-signature{
    font-weight:bold;
    font-size:17px;
    color:var(--brand-blue);
    margin-bottom:5px;
   }

   /* FOOTER WAVE */

   .footer-wave{
    position:relative;
    height:85px;
    margin:25px -15px -15px;
    overflow:hidden;
    background:var(--brand-blue);
   }

   .footer-wave::before{
    content:"";
    position:absolute;
    top:-48px;
    left:-5%;
    width:110%;
    height:90px;
    background:var(--brand-light);
    border-radius:50%;
    transform:rotate(-3deg);
   }

   .footer-wave::after{
    content:"";
    position:absolute;
    top:-28px;
    left:-5%;
    width:110%;
    height:65px;
    background:#fff;
    border-radius:50%;
    transform:rotate(2deg);
   }

   /* PRINT BUTTON */

   .print{
    text-align:center;
    margin:20px;
   }

   button{
    padding:12px 28px;
    background:var(--brand-blue);
    color:white;
    border:0;
    border-bottom:3px solid var(--brand-red);
    border-radius:7px;
    cursor:pointer;
    font-size:15px;
   }

   @media(max-width:650px){

    body{
     padding:5px;
    }

    .invoice{
     padding:7px;
    }

    .header{
     grid-template-columns:90px 1fr;
     gap:5px;
    }

    .header-logo img{
     width:80px;
     height:80px;
    }

    .header-shop h1{
     font-size:22px;
    }

    .tagline{
     font-size:12px;
    }

    .contact-bar{
     font-size:10px;
     gap:5px;
    }

    .info{
     grid-template-columns:1fr;
    }

    .product-table th,
    .product-table td{
     font-size:11px;
     padding:7px 3px;
    }

    .summary-area{
     min-height:230px;
    }

    .summary-table{
     width:75%;
    }

    .summary-table td{
     font-size:12px;
     padding:7px 5px;
    }

    .signature-area{
     grid-template-columns:1fr;
    }

   }

   @media print{

    @page{
     size:A4;
     margin:10mm;
    }

    body{
     padding:0;
     -webkit-print-color-adjust:exact;
     print-color-adjust:exact;
    }

    .invoice{
     max-width:100%;
     border:2px solid var(--brand-blue);
    }

    .print{
     display:none;
    }

   }

  </style>
 </head>

 <body>

  <div class="invoice">

   <!-- SHOP HEADER -->

   <div class="header">

    <div class="header-logo">
     ${logo?`<img src="${escapeHTML(logo)}" alt="Shop Logo">`:''}
    </div>

    <div class="header-shop">

     <h1>${escapeHTML(shopName)}</h1>

     <div class="tagline">
      Smart Shopping, Better Life
     </div>

     <div class="contact-bar">
      <span>📍 ${escapeHTML(address)}</span>
      <span>☎ ${escapeHTML(phone)}</span>
      <span>✉ ${escapeHTML(email)}</span>
     </div>

    </div>

   </div>

   <!-- CASH MEMO TITLE -->

   <div class="memo-title">
    <span>Cash Memo</span>
   </div>

   <!-- INVOICE AND CUSTOMER DETAILS -->

   <div class="info">

    <div class="invoice-details">
     <div><b>Invoice No :</b> ${escapeHTML(sale.invoice)}</div>
     <div><b>Date :</b> ${escapeHTML(sale.date||'')}</div>
    </div>

    <div class="customer-box">

     <h3>Customer Details</h3>

     <div class="customer-content">
      <div><b>Name :</b> ${escapeHTML(sale.customer||'Not Provided')}</div>
      <div><b>Mobile :</b> ${escapeHTML(sale.customerMobile||'Not Provided')}</div>
      <div><b>Address :</b> ${escapeHTML(sale.customerAddress||'Not Provided')}</div>
     </div>

    </div>

   </div>

   <!-- PRODUCT TABLE -->

   <div class="invoice-frame"
    style="--shop-watermark:url('${escapeHTML(logo)}')">

    <table class="product-table">

     <thead>
      <tr>
       <th class="sl">SL</th>
       <th class="product-name">Product Description</th>
       <th class="quantity">Quantity</th>
       <th class="price">Price</th>
       <th class="amount">Amount</th>
      </tr>
     </thead>

     <tbody>
      ${rows}
     </tbody>

    </table>

    <!-- SUMMARY -->

    <div class="summary-area">

     <div class="summary-watermark-space"></div>

     <table class="summary-table">

      <tbody>

       <tr>
        <td>Subtotal</td>
        <td>${escapeHTML(money(subtotal))}</td>
       </tr>

       <tr>
        <td>Discount</td>
        <td>${escapeHTML(money(discount))}</td>
       </tr>

       <tr class="grand-total">
        <td>Grand Total</td>
        <td>${escapeHTML(money(sale.total))}</td>
       </tr>

       ${paymentRows}

       <tr class="paid">
        <td>Total Paid</td>
        <td>${escapeHTML(money(sale.paid))}</td>
       </tr>

       <tr class="due">
        <td>Due</td>
        <td>${escapeHTML(money(sale.due))}</td>
       </tr>

      </tbody>

     </table>

    </div>

   </div>

   <!-- SIGNATURES -->

   <div class="signature-area">

    <div class="signature">
     <div class="signature-line"></div>
     Customer Signature
    </div>

    <div class="thank-you">
     ${escapeHTML(footer)}
    </div>

    <div class="signature">
     <div class="shop-signature">${escapeHTML(shopName)}</div>
     <div class="signature-line"></div>
     Authorized Signature
    </div>

   </div>

   <!-- FOOTER WAVE -->

   <div class="footer-wave"></div>

  </div>

  <div class="print">
   <button onclick="window.print()">Print / Save PDF</button>
  </div>

 </body>
 </html>
 `);

 invoiceWindow.document.close();
}