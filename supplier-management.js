// ==================================
// SUPPLIER MANAGEMENT
// ==================================

document.getElementById('supplierForm').addEventListener('submit',function(e){
 e.preventDefault();

 const oldSupplier=supplierEditIndex>=0
  ? suppliers[supplierEditIndex]
  : null;

 const supplier={
  ...(oldSupplier||{}),

  id:oldSupplier?.id ||
   ('SUP-'+Date.now()+'-'+Math.floor(Math.random()*10000)),

  name:document.getElementById('supplierName').value.trim(),
  mobile:document.getElementById('supplierMobileInput').value.trim(),
  address:document.getElementById('supplierAddress').value.trim()
 };

 if(!supplier.name){
  alert('Please enter supplier name!');
  return;
 }

 if(supplier.mobile && suppliers.some((s,i)=>
  s.mobile===supplier.mobile && i!==supplierEditIndex
 )){
  alert('এই Mobile Number দিয়ে Supplier আগে থেকেই আছে!');
  return;
 }

 supplier.openingBalance=
  Number(document.getElementById('supplierOpeningBalance').value)||0;

 if(supplierEditIndex>=0){
  suppliers[supplierEditIndex]=supplier;
  alert('Supplier Updated Successfully!');
 }else{
  suppliers.push(supplier);
  alert('Supplier Added Successfully!');
 }

 saveSuppliers();
 cancelSupplierEdit();
 renderSuppliers();
});


// ==================================
// REFRESH PURCHASE SUPPLIERS
// ==================================

function refreshPurchaseSuppliers(){
 const select=document.getElementById('purchaseSupplier');
 if(!select)return;

 const selectedId=select.value;

 select.innerHTML='<option value="">Select Supplier</option>';

 suppliers.forEach(s=>{
  const option=document.createElement('option');
  option.value=s.id;
  option.textContent=s.name;
  select.appendChild(option);
 });

 if(selectedId && suppliers.some(s=>s.id===selectedId)){
  select.value=selectedId;
 }
}


// ==================================
// REFRESH SUPPLIER PAYMENT DROPDOWN
// ==================================

function refreshSupplierPaymentDropdown(){
 const select=document.getElementById('supplierPaymentSupplier');
 if(!select)return;

 const currentValue=select.value;
 select.innerHTML='<option value="">Select Supplier</option>';

 suppliers.forEach(s=>{
  const option=document.createElement('option');
  option.value=s.id;
  option.textContent=s.name;
  select.appendChild(option);
 });

 select.value=currentValue;
}


// ==================================
// REFRESH SUPPLIER STATEMENT DROPDOWN
// ==================================

function refreshSupplierStatementDropdown(){
 const select=document.getElementById('supplierStatementSupplier');
 if(!select)return;

 const currentValue=select.value;
 select.innerHTML='<option value="">Select Supplier</option>';

 suppliers.forEach(s=>{
  const option=document.createElement('option');
  option.value=s.id;
  option.textContent=s.name;
  select.appendChild(option);
 });

 select.value=currentValue;
}


// ==================================
// RENDER SUPPLIER STATEMENT
// ==================================

function renderSupplierStatement(){

 const supplierId=document.getElementById('supplierStatementSupplier').value;
 const fromDate=document.getElementById('supplierStatementFrom').value;
 const toDate=document.getElementById('supplierStatementTo').value;

 const summary=document.getElementById('supplierStatementSummary');
 const history=document.getElementById('supplierStatementHistory');

 if(!supplierId){
  summary.textContent='Supplier নির্বাচন করুন।';
  history.innerHTML='';
  return;
 }

 const matchSupplier=p=>
  String(p.supplierId||'')===String(supplierId);

 const supplierPurchases=purchases.filter(matchSupplier);
 const payments=supplierPayments.filter(matchSupplier);

 const beforePurchases=supplierPurchases.filter(p=>
  fromDate && p.date<fromDate
 );

 const beforePayments=payments.filter(p=>
  fromDate && p.date<fromDate
 );

 const periodPurchases=supplierPurchases.filter(p=>
  (!fromDate||p.date>=fromDate)&&
  (!toDate||p.date<=toDate)
 );

 const periodPayments=payments.filter(p=>
  (!fromDate||p.date>=fromDate)&&
  (!toDate||p.date<=toDate)
 );

 const selectedSupplier=suppliers.find(s=>
  String(s.id)===String(supplierId)
 );

 const previousBalance=
  (Number(selectedSupplier?.openingBalance)||0)+
  beforePurchases.reduce((sum,p)=>sum+(Number(p.due)||0),0)-
  beforePayments.reduce((sum,p)=>sum+(Number(p.amount)||0),0);

 const totalPurchase=periodPurchases.reduce(
  (sum,p)=>sum+(Number(p.total)||0),0
 );

 const purchasePaid=periodPurchases.reduce(
  (sum,p)=>sum+(Number(p.paid)||0),0
 );

 const extraPaid=periodPayments.reduce(
  (sum,p)=>sum+(Number(p.amount)||0),0
 );

 const totalPaid=purchasePaid+extraPaid;

 const closingBalance=
  previousBalance+totalPurchase-totalPaid;

 summary.innerHTML=`
  <style>
   .supplier-summary-grid{
    display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:14px;
    margin:15px 0;
   }

   .supplier-summary-card{
    border:1px solid #d5dce5;
    border-radius:12px;
    padding:17px;
    background:#ffffff;
    box-shadow:0 2px 7px rgba(0,0,0,0.05);
    transition:0.2s;
   }

   .supplier-summary-card:hover{
    border-color:#64748b;
    box-shadow:0 4px 12px rgba(0,0,0,0.10);
   }

   .supplier-summary-label{
    font-size:13px;
    color:#64748b;
    font-weight:600;
    margin-bottom:10px;
   }

   .supplier-summary-tag{
    display:inline-block;
    font-size:10px;
    font-weight:700;
    color:#dc2626;
    background:#fee2e2;
    border:1px solid #fecaca;
    border-radius:20px;
    padding:3px 9px;
    margin-left:6px;
    vertical-align:middle;
    letter-spacing:0.3px;
   }

   .supplier-summary-value{
    font-size:20px;
    font-weight:700;
    color:#1e293b;
   }

   .supplier-summary-card.closing{
    background:#fff1f2;
    border:2px solid #dc2626;
   }

   .supplier-summary-card.closing .supplier-summary-value{
    color:#dc2626;
   }

   @media(max-width:700px){
    .supplier-summary-grid{
     grid-template-columns:repeat(2,minmax(0,1fr));
     gap:9px;
    }

    .supplier-summary-card{
     padding:12px;
    }

    .supplier-summary-value{
     font-size:16px;
    }
   }

   @media(max-width:380px){
    .supplier-summary-grid{
     grid-template-columns:1fr;
    }
   }
  </style>

  <div class="supplier-summary-grid">

   <div class="supplier-summary-card">
    <div class="supplier-summary-label">
     Opening / Previous Balance
     <span class="supplier-summary-tag">Payable</span>
    </div>
    <div class="supplier-summary-value">${money(previousBalance)}</div>
   </div>

   <div class="supplier-summary-card">
    <div class="supplier-summary-label">Total Purchase</div>
    <div class="supplier-summary-value">${money(totalPurchase)}</div>
   </div>

   <div class="supplier-summary-card">
    <div class="supplier-summary-label">Paid at Purchase</div>
    <div class="supplier-summary-value">${money(purchasePaid)}</div>
   </div>

   <div class="supplier-summary-card">
    <div class="supplier-summary-label">Subsequent Payments</div>
    <div class="supplier-summary-value">${money(extraPaid)}</div>
   </div>

   <div class="supplier-summary-card">
    <div class="supplier-summary-label">Total Paid</div>
    <div class="supplier-summary-value">${money(totalPaid)}</div>
   </div>

   <div class="supplier-summary-card closing">
    <div class="supplier-summary-label">
     Supplier's Total Balance
     <span class="supplier-summary-tag">Payable</span>
    </div>
    <div class="supplier-summary-value">${money(closingBalance)}</div>
   </div>

  </div>
 `;

 history.innerHTML='';

 if(periodPayments.length===0){
  history.innerHTML='<tr><td colspan="4">No payment history found</td></tr>';
  return;
 }

 periodPayments.forEach(p=>{
  const tr=document.createElement('tr');

  [p.date,money(p.amount),p.method||'-',p.note||'-'].forEach(value=>{
   const td=document.createElement('td');
   td.textContent=value;
   tr.appendChild(td);
  });

  history.appendChild(tr);
 });
}


// ==================================
// SAVE SUPPLIER PAYMENT
// ==================================

function saveSupplierPayment(){
 const supplierId=document.getElementById('supplierPaymentSupplier').value;
 const amount=Number(document.getElementById('supplierPaymentAmount').value);
 const date=document.getElementById('supplierPaymentDate').value;
 const method=document.getElementById('supplierPaymentMethod').value;
 const note=document.getElementById('supplierPaymentNote').value.trim();

 const supplier=suppliers.find(s=>String(s.id)===String(supplierId));

 if(!supplier){
  alert('Please select a valid Supplier!');
  return;
 }

 if(!Number.isFinite(amount)||amount<=0){
  alert('Please enter a valid payment amount!');
  return;
 }

 if(!date){
  alert('Please select Payment Date!');
  return;
 }

 const payment={
  id:'SPAY-'+Date.now(),
  supplierId:supplier.id,
  supplier:supplier.name,
  date,
  amount,
  method,
  note,
  createdAt:new Date().toISOString()
 };

 supplierPayments.unshift(payment);
 saveSupplierPayments();

 alert('Supplier Payment Saved Successfully!');

 document.getElementById('supplierPaymentAmount').value='';
 document.getElementById('supplierPaymentNote').value='';
}


// ==================================
// HANDLE PURCHASE SUPPLIER CHANGE
// ==================================

function handlePurchaseSupplierChange(){
 const supplierId=document.getElementById('purchaseSupplier').value;
 const supplier=suppliers.find(s=>s.id===supplierId);

 document.getElementById('supplierMobile').value=
  supplier ? (supplier.mobile||'') : '';

 refreshPurchaseProducts();
}


// ==================================
// RENDER SUPPLIERS
// ==================================

function renderSuppliers(){
 const search=document.getElementById('supplierSearch').value.trim().toLowerCase();
 const list=document.getElementById('supplierList');
 list.innerHTML='';

 const filtered=suppliers.map((s,i)=>({...s,index:i}))
 .filter(s=>
  (s.name||'').toLowerCase().includes(search) ||
  (s.mobile||'').toLowerCase().includes(search) ||
  (s.address||'').toLowerCase().includes(search)
 );

 if(filtered.length===0){
  list.innerHTML='<tr><td colspan="5" class="empty">কোনো Supplier পাওয়া যায়নি</td></tr>';
  return;
 }

 filtered.forEach((s,i)=>{
  const tr=document.createElement('tr');

  [i+1,s.name,s.mobile||'-',s.address||'-'].forEach(value=>{
   const td=document.createElement('td');
   td.textContent=value;
   tr.appendChild(td);
  });

  const td=document.createElement('td');
  td.className='action';

  const edit=document.createElement('button');
  edit.className='secondary';
  edit.textContent='Edit';
  edit.onclick=()=>editSupplier(s.index);

  const del=document.createElement('button');
  del.className='danger';
  del.textContent='Delete';
  del.onclick=()=>deleteSupplier(s.index);

  td.append(edit,del);
  tr.appendChild(td);
  list.appendChild(tr);
 });

 refreshPurchaseSuppliers();
 refreshSupplierPaymentDropdown();
 refreshSupplierStatementDropdown();
}


// ==================================
// EDIT SUPPLIER
// ==================================

function editSupplier(i){
 const s=suppliers[i];
 if(!s)return;

 supplierEditIndex=i;

 document.getElementById('supplierName').value=s.name||'';
 document.getElementById('supplierMobileInput').value=s.mobile||'';
 document.getElementById('supplierAddress').value=s.address||'';

 document.getElementById('supplierOpeningBalance').value=
  Number(s.openingBalance)||0;

 document.getElementById('supplierFormTitle').textContent='✏️ Edit Supplier';
 document.getElementById('supplierSubmitBtn').textContent='Save Changes';
 document.getElementById('supplierCancelBtn').style.display='inline-block';

 window.scrollTo(0,0);
}


// ==================================
// CANCEL SUPPLIER EDIT
// ==================================

function cancelSupplierEdit(){
 supplierEditIndex=-1;

 document.getElementById('supplierForm').reset();

 document.getElementById('supplierFormTitle').textContent='➕ Add New Supplier';
 document.getElementById('supplierSubmitBtn').textContent='➕ Add Supplier';
 document.getElementById('supplierCancelBtn').style.display='none';
}


// ==================================
// DELETE SUPPLIER
// ==================================

function deleteSupplier(i){
 if(!suppliers[i])return;

 if(confirm('আপনি কি এই Supplier মুছে ফেলতে চান?')){
  if(supplierEditIndex===i){
   cancelSupplierEdit();
  }

  suppliers.splice(i,1);

  if(supplierEditIndex>i){
   supplierEditIndex--;
  }

  saveSuppliers();
  renderSuppliers();

  alert('Supplier Deleted Successfully!');
 }
}