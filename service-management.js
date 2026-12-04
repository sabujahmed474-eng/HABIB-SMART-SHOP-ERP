
// ==================================
// SERVICE MANAGEMENT
// ==================================

function renderServicePaymentInputs(){

 const container=document.getElementById('servicePaymentInputs');

 const oldAmounts={};

 container.querySelectorAll('.service-payment-amount').forEach(input=>{
  oldAmounts[input.dataset.method]=input.value;
 });

 const methods=[
  {key:'cash',label:'Cash Payment'},
  {key:'bkash',label:'bKash Payment'},
  {key:'nagad',label:'Nagad Payment'},
  {key:'bank',label:'Bank Payment'},
  {key:'card',label:'Card Payment'}
 ];

 const selected=[
  ...document.querySelectorAll('.service-payment-method:checked')
 ].map(input=>input.value);

 container.innerHTML=selected.map(method=>{

  const item=methods.find(m=>m.key===method);

  return `
   <div class="service-payment-card">
    <label>${item.label}</label>
    <input
     type="number"
     min="0"
     value="${oldAmounts[method]??0}"
     class="service-payment-amount"
     data-method="${method}"
     placeholder="Enter Amount"
    >
   </div>
  `;

 }).join('');
}


document.querySelectorAll('.service-payment-method').forEach(input=>{
 input.addEventListener('change',renderServicePaymentInputs);
});


let serviceEditInvoice = null;


function addService(){

 const customer=document.getElementById('serviceCustomer').value.trim();
 const mobile=document.getElementById('serviceCustomerMobile').value.trim();
 const address=document.getElementById('serviceCustomerAddress').value.trim();
 const details=document.getElementById('serviceDetails').value.trim();

 const quantity=Number(document.getElementById('serviceQuantity').value);
 const charge=Number(document.getElementById('serviceCharge').value);
 const materialCost=Number(document.getElementById('serviceMaterialCost').value||0);
 const discount=Number(document.getElementById('serviceDiscount').value||0);
 const date=document.getElementById('serviceDate').value;

 // PAYMENT DATA

 const payments={
  cash:0,
  bkash:0,
  nagad:0,
  bank:0,
  card:0
 };

 const paymentMethods=[];
 const allowedMethods=['cash','bkash','nagad','bank','card'];

 document.querySelectorAll('#services .service-payment-amount').forEach(input=>{

  const method=input.dataset.method;

  if(!allowedMethods.includes(method))return;

  const amount=Number(input.value||0);

  payments[method]=amount;

  paymentMethods.push({
   method:method,
   amount:amount
  });

 });

 // VALIDATION

 if(!customer||!details||!date){
  alert('Customer Name, Service Details এবং Date দিন!');
  return;
 }

 if(
  !Number.isInteger(quantity)||quantity<1||
  !Number.isFinite(charge)||charge<0||
  !Number.isFinite(materialCost)||materialCost<0||
  !Number.isFinite(discount)||discount<0||
  Object.values(payments).some(p=>!Number.isFinite(p)||p<0)
 ){
  alert('সঠিক Quantity এবং টাকার পরিমাণ লিখুন!');
  return;
 }

 const subtotal=quantity*charge;
 const total=subtotal-discount;

 if(discount>subtotal){
  alert('Discount Subtotal-এর চেয়ে বেশি হতে পারবে না!');
  return;
 }

 const paid=Object.values(payments).reduce(
  (sum,amount)=>sum+amount,0
 );

 if(paid>total){
  alert('Payment Grand Total-এর চেয়ে বেশি হতে পারবে না!');
  return;
 }

 const due=total-paid;

 // CUSTOMER DATABASE

 const existingCustomer=customers.find(c=>
  (mobile&&c.mobile&&c.mobile.trim()===mobile)||
  (c.name||'').trim().toLowerCase()===customer.toLowerCase()
 );

 if(!existingCustomer){

  customers.push({
   name:customer,
   mobile:mobile,
   address:address
  });

 }else{

  if(!existingCustomer.mobile&&mobile){
   existingCustomer.mobile=mobile;
  }

  if(!existingCustomer.address&&address){
   existingCustomer.address=address;
  }

 }

 saveCustomers();

 // SERVICE DATABASE

 const services=JSON.parse(
  localStorage.getItem('habibServices')||'[]'
 );

 const serviceData={
  customer:customer,
  customerMobile:mobile,
  customerAddress:address,

  details:details,
  quantity:quantity,
  charge:charge,

  subtotal:subtotal,
  totalCharge:subtotal,
  discount:discount,
  total:total,

  payments:payments,
  paymentMethods:paymentMethods,

  paid:paid,
  due:due,

  materialCost:materialCost,
  profit:total-materialCost,

  date:date
 };

 // UPDATE EXISTING SERVICE

 if(serviceEditInvoice){

  const index=services.findIndex(
   s=>s.invoice===serviceEditInvoice
  );

  if(index===-1){
   alert('Service পাওয়া যায়নি!');
   serviceEditInvoice=null;
   return;
  }

  services[index]={
   ...services[index],
   ...serviceData
  };

  serviceEditInvoice=null;

 }else{

  // NEW SERVICE

  services.push({
   id:Date.now(),
   invoice:'SVC-'+Date.now(),
   ...serviceData
  });

 }

 localStorage.setItem(
  'habibServices',
  JSON.stringify(services)
 );

 // RESET FORM

 document.getElementById('serviceCustomer').value='';
 document.getElementById('serviceCustomerMobile').value='';
 document.getElementById('serviceCustomerAddress').value='';
 document.getElementById('serviceDetails').value='';

 document.getElementById('serviceQuantity').value=1;
 document.getElementById('serviceCharge').value='';
 document.getElementById('serviceMaterialCost').value='';
 document.getElementById('serviceDiscount').value=0;

 document.querySelectorAll('#services .service-payment-method').forEach(input=>{
  input.checked=false;
 });

 document.getElementById('servicePaymentInputs').innerHTML='';

 document.querySelector('#services .payment-dropdown')
  .removeAttribute('open');

 document.getElementById('serviceCustomerSelect').value='';
 document.getElementById('serviceDate').value=today();

 const saveButton=document.querySelector(
  '#services button[onclick="addService()"]'
 );

 if(saveButton){
  saveButton.textContent='💾 Save Service';
 }

 // REFRESH DATA

 renderServiceCustomerOptions();
 renderServiceHistory();
 renderCustomers();
 updateDashboard();

 alert('Service Successfully Saved!');

}


function editService(invoice){

 const services=JSON.parse(localStorage.getItem('habibServices')||'[]');

 const service=services.find(s=>s.invoice===invoice);

 if(!service)return;

 document.getElementById('serviceCustomer').value=service.customer||'';
 document.getElementById('serviceCustomerMobile').value=service.customerMobile||'';
 document.getElementById('serviceCustomerAddress').value=service.customerAddress||'';
 document.getElementById('serviceDetails').value=service.details||'';

 document.getElementById('serviceQuantity').value=service.quantity||1;
 document.getElementById('serviceCharge').value=service.charge||0;
 document.getElementById('serviceMaterialCost').value=service.materialCost||0;
 document.getElementById('serviceDiscount').value=service.discount||0;

 const payments=service.payments||{
  cash:service.paid||0,
  bkash:0,
  nagad:0,
  bank:0,
  card:0
 };

 let selectedMethods=[];

 if(Array.isArray(service.paymentMethods)&&service.paymentMethods.length){

  selectedMethods=service.paymentMethods.map(item=>
   typeof item==='string'?item:item.method
  );

 }else{

  selectedMethods=Object.keys(payments).filter(method=>
   Number(payments[method])>0
  );

 }

 document.querySelectorAll('#services .service-payment-method').forEach(input=>{
  input.checked=selectedMethods.includes(input.value);
 });

 renderServicePaymentInputs();

 document.querySelectorAll('#services .service-payment-amount').forEach(input=>{
  input.value=payments[input.dataset.method]||0;
 });

 document.getElementById('serviceDate').value=service.date||today();

 document.getElementById('serviceCustomerSelect').value='';

 serviceEditInvoice=invoice;

 const saveButton=document.querySelector('#services button[onclick="addService()"]');

 if(saveButton){
  saveButton.textContent='Update Service';
 }

 showPage('services',document.querySelector('.nav[onclick*="services"]'));

 window.scrollTo({top:0,behavior:'smooth'});
}


function deleteService(invoice){

 if(!confirm('আপনি কি এই Service Record Delete করতে চান?')){
  return;
 }

 const services=JSON.parse(localStorage.getItem('habibServices')||'[]');

 const updatedServices=services.filter(
  service=>service.invoice!==invoice
 );

 localStorage.setItem('habibServices',JSON.stringify(updatedServices));

 renderServiceHistory();
 updateDashboard();

 alert('Service Successfully Deleted!');
}


function renderServiceHistory(){

 const services=JSON.parse(localStorage.getItem('habibServices')||'[]');
 const container=document.getElementById('serviceHistory');

 container.innerHTML='';

 if(services.length===0){
  container.textContent='No Services Found';
  return;
 }

 const table=document.createElement('table');
 table.style.width='100%';

 const headers=[
  'Invoice','Date','Customer','Service Details',
  'Quantity','Total Charge','Material Cost','Profit','Action'
 ];

 const thead=document.createElement('thead');
 const headRow=document.createElement('tr');

 headers.forEach(header=>{
  const th=document.createElement('th');
  th.textContent=header;
  headRow.appendChild(th);
 });

 thead.appendChild(headRow);
 table.appendChild(thead);

 const tbody=document.createElement('tbody');

 services.slice().reverse().forEach(service=>{

  const row=document.createElement('tr');

  const values=[
   service.invoice||'-',
   service.date,
   service.customer,
   service.details,
   service.quantity||1,
   Number(service.totalCharge??service.charge).toFixed(2),
   Number(service.materialCost).toFixed(2),
   Number(service.profit).toFixed(2)
  ];

  values.forEach(value=>{
   const td=document.createElement('td');
   td.textContent=value;
   row.appendChild(td);
  });

  const action=document.createElement('td');

  const invoiceBtn=document.createElement('button');
  invoiceBtn.textContent='Invoice';
  invoiceBtn.className='secondary';
  invoiceBtn.onclick=()=>viewServiceInvoice(service.invoice);

  const editBtn=document.createElement('button');
  editBtn.textContent='Edit';
  editBtn.className='secondary';
  editBtn.onclick=()=>editService(service.invoice);

  const deleteBtn=document.createElement('button');
  deleteBtn.textContent='Delete';
  deleteBtn.className='danger';
  deleteBtn.onclick=()=>deleteService(service.invoice);

  action.append(invoiceBtn,editBtn,deleteBtn);
  row.appendChild(action);

  tbody.appendChild(row);
 });

 table.appendChild(tbody);
 container.appendChild(table);
}


// ==================================
// SERVICE CUSTOMER OPTIONS
// ==================================

function renderServiceCustomerOptions(){

 const select=document.getElementById('serviceCustomerSelect');

 if(!select)return;

 select.innerHTML='<option value="">-- Select Existing Customer --</option>';

 customers.forEach((customer,index)=>{

  const option=document.createElement('option');

  option.value=index;
  option.textContent=customer.name+' - '+(customer.mobile||'');

  select.appendChild(option);

 });

 select.onchange=function(){

  const index=this.value;

  if(index==='')return;

  const customer=customers[Number(index)];

  if(!customer)return;

  document.getElementById('serviceCustomer').value=customer.name||'';
  document.getElementById('serviceCustomerMobile').value=customer.mobile||'';
  document.getElementById('serviceCustomerAddress').value=customer.address||'';

 };

}


// ==================================
// SERVICE INVOICE
// ==================================

function viewServiceInvoice(invoice){

 const services=JSON.parse(localStorage.getItem('habibServices')||'[]');
 const service=services.find(s=>s.invoice===invoice);

 if(!service)return;

 const settings=JSON.parse(
  localStorage.getItem('habibShopSettings')||'{}'
 );

 const shopName=settings.name||'Habib Smart Shop';
 const phone=settings.phone||'';
 const email=settings.email||'';
 const address=settings.address||'';
 const footer=settings.footer||'Thank you for choosing our service!';
 const logo=settings.logo||'';

 const quantity=Number(service.quantity)||1;
 const charge=Number(service.charge)||0;
 const subtotal=Number(service.totalCharge??service.subtotal??(quantity*charge));
 const discount=Number(service.discount)||0;
 const total=Number(service.total??(subtotal-discount));
 const paid=Number(service.paid)||0;
 const due=Number(service.due??(total-paid));

 const payments=service.payments||{};

 // PAYMENT METHOD ROWS

 let paymentRows='';

 if(Array.isArray(service.paymentMethods)&&service.paymentMethods.length){

  service.paymentMethods.forEach(payment=>{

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
   ['Card',payments.card]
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

 if(!paymentRows&&paid>0){

  paymentRows+=`
   <tr class="payment-row">
    <td>Previous Payment</td>
    <td>${escapeHTML(money(paid))}</td>
   </tr>
  `;

 }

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
  <title>Service Invoice - ${escapeHTML(service.invoice)}</title>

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

   /* INVOICE TITLE */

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

   /* SERVICE TABLE AND WATERMARK */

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

   <!-- INVOICE TITLE -->

   <div class="memo-title">
    <span>Service Invoice</span>
   </div>

   <!-- INVOICE AND CUSTOMER DETAILS -->

   <div class="info">

    <div class="invoice-details">
     <div><b>Invoice No :</b> ${escapeHTML(service.invoice)}</div>
     <div><b>Date :</b> ${escapeHTML(service.date||'')}</div>
    </div>

    <div class="customer-box">

     <h3>Customer Details</h3>

     <div class="customer-content">
      <div><b>Name :</b> ${escapeHTML(service.customer||'Not Provided')}</div>
      <div><b>Mobile :</b> ${escapeHTML(service.customerMobile||'Not Provided')}</div>
      <div><b>Address :</b> ${escapeHTML(service.customerAddress||'Not Provided')}</div>
     </div>

    </div>

   </div>

   <!-- SERVICE TABLE -->

   <div class="invoice-frame"
    style="--shop-watermark:url('${escapeHTML(logo)}')">

    <table class="product-table">

     <thead>
      <tr>
       <th class="sl">SL</th>
       <th class="product-name">Service Details</th>
       <th class="quantity">Quantity</th>
       <th class="price">Service Charge</th>
       <th class="amount">Amount</th>
      </tr>
     </thead>

     <tbody>
      <tr>
       <td class="sl">1</td>
       <td class="product-name">${escapeHTML(service.details||'')}</td>
       <td class="quantity">${quantity}</td>
       <td class="price">${escapeHTML(money(charge))}</td>
       <td class="amount">${escapeHTML(money(subtotal))}</td>
      </tr>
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
        <td>${escapeHTML(money(total))}</td>
       </tr>

       ${paymentRows}

       <tr class="paid">
        <td>Total Paid</td>
        <td>${escapeHTML(money(paid))}</td>
       </tr>

       <tr class="due">
        <td>Due</td>
        <td>${escapeHTML(money(due))}</td>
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


// ========================================
// END SERVICE MANAGEMENT
// ========================================
