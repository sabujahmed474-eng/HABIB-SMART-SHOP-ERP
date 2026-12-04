
// ========================================
// CUSTOMER MANAGEMENT
// ========================================

function renderCustomers(){
 const search=document.getElementById('customerSearch').value.trim().toLowerCase();
 const list=document.getElementById('customerList');

 list.innerHTML='';

 const filtered=customers.map((c,i)=>({...c,index:i}))
 .filter(c=>
  c.name.toLowerCase().includes(search) ||
  c.mobile.toLowerCase().includes(search) ||
  c.address.toLowerCase().includes(search)
 );

 if(filtered.length===0){
  list.innerHTML='<tr><td colspan="5" class="empty">কোনো Customer পাওয়া যায়নি</td></tr>';
  return;
 }

 filtered.forEach((c,i)=>{
  const tr=document.createElement('tr');

  [i+1,c.name,c.mobile||'-',c.address||'-'].forEach(value=>{
   const td=document.createElement('td');
   td.textContent=value;
   tr.appendChild(td);
  });

  const td=document.createElement('td');
  td.className='action';

  const edit=document.createElement('button');
  edit.className='secondary';
  edit.textContent='Edit';
  edit.onclick=()=>editCustomer(c.index);

  const del=document.createElement('button');
  del.className='danger';
  del.textContent='Delete';
  del.onclick=()=>removeCustomer(c.index);

  td.append(edit,del);
  tr.appendChild(td);

  list.appendChild(tr);
 });
}

function editCustomer(i){

 const c=customers[i];
 if(!c)return;

 customerEditIndex=i;

 document.getElementById('customerName').value=c.name;
 document.getElementById('customerMobile').value=c.mobile;
 document.getElementById('customerAddress').value=c.address;

 document.getElementById('customerFormTitle').textContent='✏️ Edit Customer';
 document.getElementById('customerSubmitBtn').textContent='Save Changes';
 document.getElementById('customerCancelBtn').style.display='inline-block';

 window.scrollTo(0,0);
}

function cancelCustomerEdit(){

 customerEditIndex=-1;

 document.getElementById('customerForm').reset();

 document.getElementById('customerFormTitle').textContent='➕ Add New Customer';
 document.getElementById('customerSubmitBtn').textContent='➕ Add Customer';
 document.getElementById('customerCancelBtn').style.display='none';
}

function removeCustomer(i){

 if(!customers[i])return;

 if(confirm('আপনি কি এই Customer মুছে ফেলতে চান?')){
  if(customerEditIndex===i){
   cancelCustomerEdit();
  }

  customers.splice(i,1);

  if(customerEditIndex>i){
   customerEditIndex--;
  }

  saveCustomers();
  renderCustomers();

  alert('Customer Deleted Successfully!');
 }
}

// ========================================
// CUSTOMER FORM SUBMIT EVENT
// ========================================

document.getElementById('customerForm').addEventListener('submit',function(e){

 e.preventDefault();

 const customer={
  name:document.getElementById('customerName').value.trim(),
  mobile:document.getElementById('customerMobile').value.trim(),
  address:document.getElementById('customerAddress').value.trim()
 };

 if(!customer.name){
  alert('Please enter customer name!');
  return;
 }

 if(customer.mobile && customers.some((c,i)=>
  c.mobile===customer.mobile && i!==customerEditIndex
 )){
  alert('এই Mobile Number দিয়ে Customer আগে থেকেই আছে!');
  return;
 }

 if(customerEditIndex>=0){
  customers[customerEditIndex]=customer;
  alert('Customer Updated Successfully!');
 }else{
  customers.push(customer);
  alert('Customer Added Successfully!');
 }

 saveCustomers();
 cancelCustomerEdit();
 renderCustomers();

});

// ========================================
// CUSTOMER LEDGER
// ========================================

function renderCustomerLedger(){

 const select=document.getElementById('ledgerCustomer');
 const previousValue=select.value;

 // Customer List তৈরি
 const customerMap=new Map();

 sales.forEach(s=>{
  const name=s.customer||'Walk-in Customer';
  const mobile=s.customerMobile||'';
  const key=JSON.stringify({name,mobile});

  if(!customerMap.has(key)){
   customerMap.set(key,{name,mobile});
  }
 });

 select.innerHTML='<option value="">Select Customer</option>';

 customerMap.forEach((customer,key)=>{
  select.innerHTML+=`
   <option value="${escapeHTML(key)}">
    ${escapeHTML(customer.name)}
    ${customer.mobile?' - '+escapeHTML(customer.mobile):''}
   </option>
  `;
 });

 if(previousValue&&customerMap.has(previousValue)){
  select.value=previousValue;
 }

 const selectedValue=select.value;

 if(!selectedValue){
  document.getElementById('ledgerTotalPurchase').textContent=money(0);
  document.getElementById('ledgerTotalPaid').textContent=money(0);
  document.getElementById('ledgerCurrentDue').textContent=money(0);

  document.getElementById('ledgerInvoiceBody').innerHTML=
   '<tr><td colspan="5">Select a Customer</td></tr>';

  document.getElementById('ledgerPaymentBody').innerHTML=
   '<tr><td colspan="5">Select a Customer</td></tr>';

  return;
 }

 const customer=JSON.parse(selectedValue);

 const fromDate=document.getElementById('ledgerFromDate').value;
 const toDate=document.getElementById('ledgerToDate').value;

 const customerSales=sales.filter(s=>
  (s.customer||'Walk-in Customer')===customer.name&&
  (s.customerMobile||'')===customer.mobile&&
  (!fromDate||s.date>=fromDate)&&
  (!toDate||s.date<=toDate)
 );

 const totalPurchase=customerSales.reduce((sum,s)=>
  sum+Number(s.total||0),0
 );

 const totalPaid=customerSales.reduce((sum,s)=>
  sum+Number(s.paid||0),0
 );

 const totalDue=customerSales.reduce((sum,s)=>
  sum+Number(s.due||0),0
 );

 document.getElementById('ledgerTotalPurchase').textContent=money(totalPurchase);
 document.getElementById('ledgerTotalPaid').textContent=money(totalPaid);
 document.getElementById('ledgerCurrentDue').textContent=money(totalDue);

 // Invoice History
 let invoiceRows='';

 customerSales.forEach(s=>{
  invoiceRows+=`
   <tr>
    <td>${escapeHTML(s.date||'')}</td>
    <td>${escapeHTML(s.invoice||'')}</td>
    <td>${escapeHTML(money(s.total))}</td>
    <td>${escapeHTML(money(s.paid))}</td>
    <td>${escapeHTML(money(s.due))}</td>
   </tr>
  `;
 });

 if(!invoiceRows){
  invoiceRows='<tr><td colspan="5">No Invoice Found</td></tr>';
 }

 document.getElementById('ledgerInvoiceBody').innerHTML=invoiceRows;

 // Payment History
 const customerInvoices=customerSales.map(s=>s.invoice);

 const customerPayments=duePayments.filter(p=>
  customerInvoices.includes(p.invoice)
 );

 let paymentRows='';

 customerPayments.slice().reverse().forEach(p=>{
  paymentRows+=`
   <tr>
    <td>${escapeHTML(p.date||'')}</td>
    <td>${escapeHTML(p.invoice||'')}</td>
    <td>${escapeHTML(p.method||'')}</td>
    <td>${escapeHTML(money(p.amount))}</td>
    <td>${escapeHTML(p.note||'')}</td>
   </tr>
  `;
 });

 if(!paymentRows){
  paymentRows='<tr><td colspan="5">No Payment History</td></tr>';
 }

 document.getElementById('ledgerPaymentBody').innerHTML=paymentRows;
}

function printCustomerLedger(){

 const customerValue=document.getElementById('ledgerCustomer').value;

 if(!customerValue){
  alert('প্রথমে একজন Customer নির্বাচন করুন।');
  return;
 }

 const customer=JSON.parse(customerValue);

 const customerSales=sales.filter(s=>
  (s.customer||'Walk-in Customer')===customer.name&&
  (s.customerMobile||'')===customer.mobile
 );

 if(customerSales.length===0){
  alert('এই Customer-এর কোনো Invoice পাওয়া যায়নি।');
  return;
 }

 const totalPurchase=customerSales.reduce((sum,s)=>
  sum+Number(s.total||0),0
 );

 const totalPaid=customerSales.reduce((sum,s)=>
  sum+Number(s.paid||0),0
 );

 const totalDue=customerSales.reduce((sum,s)=>
  sum+Number(s.due||0),0
 );

 let invoiceRows='';

 customerSales.forEach(s=>{
  invoiceRows+=`
   <tr>
    <td>${escapeHTML(s.date||'')}</td>
    <td>${escapeHTML(s.invoice||'')}</td>
    <td>${escapeHTML(money(s.total))}</td>
    <td>${escapeHTML(money(s.paid))}</td>
    <td>${escapeHTML(money(s.due))}</td>
   </tr>
  `;
 });

 const invoiceNumbers=customerSales.map(s=>s.invoice);

 const customerPayments=duePayments.filter(p=>
  invoiceNumbers.includes(p.invoice)
 );

 let paymentRows='';

 customerPayments.forEach(p=>{
  paymentRows+=`
   <tr>
    <td>${escapeHTML(p.date||'')}</td>
    <td>${escapeHTML(p.invoice||'')}</td>
    <td>${escapeHTML(p.method||'')}</td>
    <td>${escapeHTML(money(p.amount))}</td>
    <td>${escapeHTML(p.note||'')}</td>
   </tr>
  `;
 });

 if(!paymentRows){
  paymentRows='<tr><td colspan="5">No Payment History</td></tr>';
 }

 const settings=JSON.parse(
  localStorage.getItem('habibShopSettings')||'{}'
 );

 const shopName=settings.name||'Your Shop Name';

 const printWindow=window.open('','_blank','width=1000,height=750');

 if(!printWindow){
  alert('Please allow pop-ups to print Customer Ledger.');
  return;
 }

 printWindow.document.write(`
  <!DOCTYPE html>
  <html>
  <head>
   <title>Customer Ledger</title>
   <style>
    body{
     font-family:Arial,sans-serif;
     padding:25px;
     color:#222;
    }

    h2,h3{text-align:center}

    .info{
     margin:25px 0;
     line-height:1.8;
    }

    .cards{
     display:grid;
     grid-template-columns:repeat(4,minmax(0,1fr));
     gap:18px;
     margin:22px 0;
    }

    .card{
     min-width:0;
     background:white;
     padding:22px;
     border-radius:15px;
     border:1px solid #e2e8f0;
     text-align:center;

     box-shadow:
      0 5px 10px rgba(0,0,0,0.05),
      0 12px 25px rgba(0,0,0,0.08),
      0 2px 4px rgba(0,0,0,0.04);

     transition:all 0.3s ease;
    }

    .card:hover{
     transform:translateY(-5px);
     box-shadow:
      0 8px 15px rgba(0,0,0,0.08),
      0 18px 35px rgba(0,0,0,0.13),
      0 3px 6px rgba(0,0,0,0.05);
    }

    table{
     width:100%;
     border-collapse:collapse;
     margin:15px 0 25px;
    }

    th,td{
     border:1px solid #bbb;
     padding:9px;
     text-align:left;
    }

    th{background:#eee}

    @media print{
     body{padding:5px}
    }
   </style>
  </head>
  <body>
   <h2>${escapeHTML(shopName)}</h2>
   <h3>CUSTOMER LEDGER</h3>

   <div class="info">
    <b>Customer Name:</b> ${escapeHTML(customer.name)}<br>
    <b>Mobile:</b> ${escapeHTML(customer.mobile||'Not Provided')}<br>
    <b>Report Date:</b> ${escapeHTML(today())}
   </div>

   <div class="cards">
    <div class="card">
     <b>Total Purchase</b>
     <h3>${escapeHTML(money(totalPurchase))}</h3>
    </div>

    <div class="card">
     <b>Total Paid</b>
     <h3>${escapeHTML(money(totalPaid))}</h3>
    </div>

    <div class="card">
     <b>Current Due</b>
     <h3>${escapeHTML(money(totalDue))}</h3>
    </div>
   </div>

   <h3>Invoice History</h3>

   <table>
    <thead>
     <tr>
      <th>Date</th>
      <th>Invoice</th>
      <th>Total</th>
      <th>Paid</th>
      <th>Due</th>
     </tr>
    </thead>
    <tbody>${invoiceRows}</tbody>
   </table>

   <h3>Payment History</h3>

   <table>
    <thead>
     <tr>
      <th>Date</th>
      <th>Invoice</th>
      <th>Method</th>
      <th>Amount</th>
      <th>Note</th>
     </tr>
    </thead>
    <tbody>${paymentRows}</tbody>
   </table>

   <script>
    window.onload=function(){
     window.print();
    };
   <\/script>
  </body>
  </html>
 `);

 printWindow.document.close();
}

function exportCustomerLedger(){

 if(typeof XLSX==='undefined'){
  alert('Excel Library লোড হয়নি। Internet Connection পরীক্ষা করুন।');
  return;
 }

 const customerValue=document.getElementById('ledgerCustomer').value;

 if(!customerValue){
  alert('প্রথমে একজন Customer নির্বাচন করুন।');
  return;
 }

 const customer=JSON.parse(customerValue);

 const fromDate=document.getElementById('ledgerFromDate').value;
 const toDate=document.getElementById('ledgerToDate').value;

 const customerSales=sales.filter(s=>
  (s.customer||'Walk-in Customer')===customer.name&&
  (s.customerMobile||'')===customer.mobile&&
  (!fromDate||s.date>=fromDate)&&
  (!toDate||s.date<=toDate)
 );

 if(customerSales.length===0){
  alert('এই সময়ের মধ্যে কোনো Invoice পাওয়া যায়নি।');
  return;
 }

 const totalPurchase=customerSales.reduce((sum,s)=>
  sum+Number(s.total||0),0
 );

 const totalPaid=customerSales.reduce((sum,s)=>
  sum+Number(s.paid||0),0
 );

 const totalDue=customerSales.reduce((sum,s)=>
  sum+Number(s.due||0),0
 );

 const invoices=customerSales.map(s=>s.invoice);

 const customerPayments=duePayments.filter(p=>
  invoices.includes(p.invoice)
 );

 // SUMMARY SHEET
 const summary=[
  ['CUSTOMER LEDGER'],
  ['Customer Name',customer.name],
  ['Mobile',customer.mobile||''],
  ['From Date',fromDate||'All'],
  ['To Date',toDate||'All'],
  [],
  ['Total Purchase',totalPurchase],
  ['Total Paid',totalPaid],
  ['Current Due',totalDue]
 ];

 // INVOICE HISTORY
 const invoiceData=[
  ['Date','Invoice','Total','Paid','Due']
 ];

 customerSales.forEach(s=>{
  invoiceData.push([
   s.date||'',
   s.invoice||'',
   Number(s.total)||0,
   Number(s.paid)||0,
   Number(s.due)||0
  ]);
 });

 // PAYMENT HISTORY
 const paymentData=[
  ['Date','Invoice','Method','Amount','Note']
 ];

 customerPayments.forEach(p=>{
  paymentData.push([
   p.date||'',
   p.invoice||'',
   p.method||'',
   Number(p.amount)||0,
   p.note||''
  ]);
 });

 const workbook=XLSX.utils.book_new();

 const summarySheet=XLSX.utils.aoa_to_sheet(summary);
 const invoiceSheet=XLSX.utils.aoa_to_sheet(invoiceData);
 const paymentSheet=XLSX.utils.aoa_to_sheet(paymentData);

 summarySheet['!cols']=[
  {wch:22},
  {wch:28}
 ];

 invoiceSheet['!cols']=[
  {wch:16},{wch:22},{wch:16},{wch:16},{wch:16}
 ];

 paymentSheet['!cols']=[
  {wch:16},{wch:22},{wch:16},{wch:16},{wch:30}
 ];

 // Amount Format
 [7,8,9].forEach(row=>{
  const cell=summarySheet['B'+row];
  if(cell)cell.z='#,##0.00';
 });

 for(let row=2;row<=invoiceData.length;row++){
  ['C','D','E'].forEach(col=>{
   const cell=invoiceSheet[col+row];
   if(cell)cell.z='#,##0.00';
  });
 }

 for(let row=2;row<=paymentData.length;row++){
  const cell=paymentSheet['D'+row];
  if(cell)cell.z='#,##0.00';
 }

 XLSX.utils.book_append_sheet(workbook,summarySheet,'Summary');
 XLSX.utils.book_append_sheet(workbook,invoiceSheet,'Invoice History');
 XLSX.utils.book_append_sheet(workbook,paymentSheet,'Payment History');

 const fileName='Customer_Ledger_'+
  customer.name.replace(/[^a-zA-Z0-9\u0980-\u09FF_-]/g,'_')+
  '.xlsx';

 XLSX.writeFile(workbook,fileName);

 alert('Excel File Export Successfully!');
}

// ========================================
// END CUSTOMER MANAGEMENT
// ========================================
