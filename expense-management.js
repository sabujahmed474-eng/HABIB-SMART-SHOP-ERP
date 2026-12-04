
// ==================================
// EXPENSE MANAGEMENT
// ==================================

document.getElementById('expenseDate').value =
 new Date().toISOString().split('T')[0];

document.getElementById('expenseForm').addEventListener('submit',function(e){
 e.preventDefault();

 const isRaw =
  document.getElementById('expenseCategory').value === 'Raw Material';

 let expense;

 if(isRaw){

  const quantity = Number(document.getElementById('rawMaterialQuantity').value);
  const unitPrice = Number(document.getElementById('rawMaterialUnitPrice').value);

  expense = {
   name: document.getElementById('rawMaterialName').value.trim(),
   category: 'Raw Material',
   amount: quantity * unitPrice,
   date: document.getElementById('rawMaterialDate').value,
   description: 'Quantity: ' + quantity +
    ' ' + document.getElementById('rawMaterialUnit').value +
    ', Unit Price: ৳' + unitPrice,
   rawMaterial: true,
   materialName: document.getElementById('rawMaterialName').value.trim(),
   quantity: quantity,
   unit: document.getElementById('rawMaterialUnit').value,
   unitPrice: unitPrice
  };

  if(!expense.name || !expense.date || quantity <= 0 ||
     !expense.unit || unitPrice <= 0){
   alert('Please enter valid Raw Material information!');
   return;
  }

 }else{

  expense = {
   name: document.getElementById('expenseName').value.trim(),
   category: document.getElementById('expenseCategory').value,
   amount: Number(document.getElementById('expenseAmount').value),
   date: document.getElementById('expenseDate').value,
   description: document.getElementById('expenseDescription').value.trim()
  };

  if(!expense.name || !expense.category ||
     expense.amount <= 0 || !expense.date){
   alert('Please enter valid expense information!');
   return;
  }
 }

 if(expenseEditIndex >= 0){
  expenses[expenseEditIndex] = expense;
  alert('Expense Updated Successfully!');
 }else{
  expenses.push(expense);
  alert(isRaw ?
   'Raw Material Added Successfully!' :
   'Expense Added Successfully!');
 }

 saveExpenses();
 cancelExpenseEdit();
 renderExpenses();
 renderRawMaterialHistory();
 updateDashboard();
});


// ==================================
// RAW MATERIAL FORM TOGGLE
// ==================================

const expenseCategorySelect =
 document.getElementById('expenseCategory');

expenseCategorySelect.addEventListener('change', function(){

 const isRaw = this.value === 'Raw Material';

 document.getElementById('rawMaterialForm').style.display =
  isRaw ? 'block' : 'none';

 // Hide normal expense fields
 ['expenseName','expenseAmount','expenseDate','expenseDescription']
 .forEach(id=>{
  const field = document.getElementById(id);
  field.closest('div').style.display = isRaw ? 'none' : '';
 });

 // Required fields
 ['expenseName','expenseAmount','expenseDate'].forEach(id=>{
  document.getElementById(id).required = !isRaw;
 });

 // Raw material required fields
 ['rawMaterialName','rawMaterialDate','rawMaterialQuantity',
  'rawMaterialUnit','rawMaterialUnitPrice'].forEach(id=>{
  document.getElementById(id).required = isRaw;
 });

 if(isRaw){
  document.getElementById('rawMaterialDate').value =
   document.getElementById('expenseDate').value ||
   new Date().toISOString().split('T')[0];
 }

});


// ==================================
// RAW MATERIAL TOTAL PRICE CALCULATION
// ==================================

function calculateRawMaterialTotal(){

 const quantity = Number(
  document.getElementById('rawMaterialQuantity').value
 ) || 0;

 const unitPrice = Number(
  document.getElementById('rawMaterialUnitPrice').value
 ) || 0;

 document.getElementById('rawMaterialTotalPrice').value =
  (quantity * unitPrice).toFixed(2);
}

document.getElementById('rawMaterialQuantity')
 .addEventListener('input', calculateRawMaterialTotal);

document.getElementById('rawMaterialUnitPrice')
 .addEventListener('input', calculateRawMaterialTotal);


// ==================================
// RENDER EXPENSES
// ==================================

function renderExpenses(){
 const search=document.getElementById('expenseSearch').value.trim().toLowerCase();
 const list=document.getElementById('expenseList');

 list.innerHTML='';

 const total=expenses.reduce((sum,e)=>sum+Number(e.amount||0),0);

 document.getElementById('totalExpenseAmount').textContent=
  '৳ '+total.toLocaleString('en-BD',{minimumFractionDigits:2,maximumFractionDigits:2});

 const filtered=expenses.map((e,i)=>({...e,index:i}))
 .filter(e=>
  (e.name||'').toLowerCase().includes(search) ||
  (e.category||'').toLowerCase().includes(search) ||
  (e.date||'').includes(search) ||
  (e.description||'').toLowerCase().includes(search)
 );

 if(filtered.length===0){
  list.innerHTML='<tr><td colspan="7" class="empty">কোনো Expense পাওয়া যায়নি</td></tr>';
  return;
 }

 filtered.forEach((e,i)=>{
  const tr=document.createElement('tr');

  [i+1,e.date,e.name,e.category,
   '৳ '+Number(e.amount).toLocaleString('en-BD'),
   e.description||'-'
  ].forEach(value=>{
   const td=document.createElement('td');
   td.textContent=value;
   tr.appendChild(td);
  });

  const td=document.createElement('td');
  td.className='action';

  const edit=document.createElement('button');
  edit.className='secondary';
  edit.textContent='Edit';
  edit.onclick=()=>editExpense(e.index);

  const del=document.createElement('button');
  del.className='danger';
  del.textContent='Delete';
  del.onclick=()=>deleteExpense(e.index);

  td.append(edit,del);
  tr.appendChild(td);
  list.appendChild(tr);
 });
}


// ==================================
// RAW MATERIAL HISTORY
// ==================================

function renderRawMaterialHistory(){

 const list = document.getElementById('rawMaterialHistoryList');
 const search = document.getElementById('rawMaterialSearch').value.trim().toLowerCase();
 const filter = document.getElementById('rawMaterialDateFilter').value;

 const now = new Date();
 const todayDate = new Date().toISOString().split('T')[0];

 const thisMonth = todayDate.substring(0,7);

 const lastMonthDate = new Date(now.getFullYear(),now.getMonth()-1,1);
 const lastMonth = lastMonthDate.getFullYear() + '-' +
  String(lastMonthDate.getMonth()+1).padStart(2,'0');

 const fromDate = document.getElementById('rawMaterialFromDate').value;
 const toDate = document.getElementById('rawMaterialToDate').value;

 let materials = expenses.map((e,index)=>({...e,index}))
  .filter(e=>e.category === 'Raw Material');

 materials = materials.filter(e=>{

  const name = (e.materialName || e.name || '').toLowerCase();

  if(!name.includes(search)) return false;

  if(filter === 'today' && e.date !== todayDate) return false;

  if(filter === 'thisMonth' && !e.date.startsWith(thisMonth)) return false;

  if(filter === 'lastMonth' && !e.date.startsWith(lastMonth)) return false;

  if(filter === 'custom'){
   if(fromDate && e.date < fromDate) return false;
   if(toDate && e.date > toDate) return false;
  }

  return true;
 });

 list.innerHTML = '';

 const total = materials.reduce((sum,e)=>sum+Number(e.amount||0),0);

 document.getElementById('rawMaterialHistoryTotal').textContent =
  'Total: ৳ ' + total.toLocaleString('en-BD',{minimumFractionDigits:2,maximumFractionDigits:2});

 if(materials.length === 0){
  list.innerHTML =
   '<tr><td colspan="7" class="empty">কোনো Raw Material পাওয়া যায়নি</td></tr>';
  return;
 }

 materials.forEach((e,i)=>{

  const tr = document.createElement('tr');

  const values = [
   i+1,
   e.date,
   e.materialName || e.name,
   (e.quantity || 0) + ' ' + (e.unit || ''),
   '৳ ' + Number(e.unitPrice || 0).toLocaleString('en-BD'),
   '৳ ' + Number(e.amount || 0).toLocaleString('en-BD')
  ];

  values.forEach(value=>{
   const td = document.createElement('td');
   td.textContent = value;
   tr.appendChild(td);
  });

  const td = document.createElement('td');
  td.className = 'action';

  const edit = document.createElement('button');
  edit.className = 'secondary';
  edit.textContent = 'Edit';
  edit.onclick = ()=>editExpense(e.index);

  const del = document.createElement('button');
  del.className = 'danger';
  del.textContent = 'Delete';
  del.onclick = ()=>deleteExpense(e.index);

  td.append(edit,del);
  tr.appendChild(td);

  list.appendChild(tr);
 });
}


// ==================================
// RAW MATERIAL DATE FILTER
// ==================================

document.getElementById('rawMaterialDateFilter')
 .addEventListener('change',function(){

  document.getElementById('rawMaterialCustomDates').style.display =
   this.value === 'custom' ? 'block' : 'none';

  renderRawMaterialHistory();
 });

document.getElementById('rawMaterialSearch')
 .addEventListener('input',renderRawMaterialHistory);

document.getElementById('rawMaterialFromDate')
 .addEventListener('change',renderRawMaterialHistory);

document.getElementById('rawMaterialToDate')
 .addEventListener('change',renderRawMaterialHistory);


// ==================================
// EDIT EXPENSE
// ==================================

function editExpense(i){

 const e=expenses[i];
 if(!e)return;

 expenseEditIndex=i;

 document.getElementById('expenseName').value=e.name||'';
 document.getElementById('expenseCategory').value=e.category||'';
 document.getElementById('expenseAmount').value=e.amount||'';
 document.getElementById('expenseDate').value=e.date||'';
 document.getElementById('expenseDescription').value=e.description||'';

 const isRaw=e.category==='Raw Material';

 // Show correct form
 document.getElementById('expenseCategory').dispatchEvent(
  new Event('change')
 );

 if(isRaw){

  document.getElementById('rawMaterialName').value=
   e.materialName||e.name||'';

  document.getElementById('rawMaterialDate').value=e.date||'';

  document.getElementById('rawMaterialQuantity').value=
   e.quantity||'';

  document.getElementById('rawMaterialUnit').value=
   e.unit||'';

  document.getElementById('rawMaterialUnitPrice').value=
   e.unitPrice||'';

  calculateRawMaterialTotal();
 }

 document.getElementById('expenseFormTitle').textContent=
  '✏️ Edit Expense';

 document.getElementById('expenseSubmitBtn').textContent=
  'Save Changes';

 document.getElementById('expenseCancelBtn').style.display=
  'inline-block';

 window.scrollTo(0,0);
}


// ==================================
// CANCEL EXPENSE EDIT
// ==================================

function cancelExpenseEdit(){

 expenseEditIndex=-1;

 document.getElementById('expenseForm').reset();

 // Reset Raw Material Form
 document.getElementById('rawMaterialForm').style.display='none';

 document.getElementById('rawMaterialTotalPrice').value='';

 // Show Normal Expense Fields
 ['expenseName','expenseAmount','expenseDate','expenseDescription']
 .forEach(id=>{
  document.getElementById(id).closest('div').style.display='';
 });

 // Reset Required Fields
 ['expenseName','expenseAmount','expenseDate'].forEach(id=>{
  document.getElementById(id).required=true;
 });

 ['rawMaterialName','rawMaterialDate','rawMaterialQuantity',
  'rawMaterialUnit','rawMaterialUnitPrice'].forEach(id=>{
  document.getElementById(id).required=false;
 });

 document.getElementById('expenseFormTitle').textContent=
  '➕ Add New Expense';

 document.getElementById('expenseSubmitBtn').textContent=
  '➕ Add Expense';

 document.getElementById('expenseCancelBtn').style.display='none';

 document.getElementById('expenseDate').value=
  new Date().toISOString().split('T')[0];

 document.getElementById('rawMaterialDate').value=
  new Date().toISOString().split('T')[0];
}


// ==================================
// DELETE EXPENSE
// ==================================

function deleteExpense(i){
 if(!expenses[i])return;

 if(confirm('আপনি কি এই Expense মুছে ফেলতে চান?')){
  if(expenseEditIndex===i){
   cancelExpenseEdit();
  }

  expenses.splice(i,1);

  if(expenseEditIndex>i){
   expenseEditIndex--;
  }

  saveExpenses();
  renderExpenses();
  renderRawMaterialHistory();
updateDashboard();
  alert('Expense Deleted Successfully!');
 }
}


// ========================================
// END EXPENSE MANAGEMENT
// ========================================
