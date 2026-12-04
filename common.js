
// ==================================
// THEME MANAGEMENT
// ==================================

function toggleTheme(){

 const isDark = document.body.classList.toggle('dark-mode');

 const btn = document.getElementById('themeToggleBtn');

 if(isDark){
  btn.innerHTML = '☀️ Light Mode';
  localStorage.setItem('habibTheme','dark');
 }else{
  btn.innerHTML = '🌙 Dark Mode';
  localStorage.setItem('habibTheme','light');
 }

}


/* LOAD SAVED THEME */

function applySavedTheme(){

 const savedTheme = localStorage.getItem('habibTheme') || 'light';

 const isDark = savedTheme === 'dark';

 document.body.classList.toggle('dark-mode', isDark);

 const btn = document.getElementById('themeToggleBtn');

 if(btn){
  btn.innerHTML = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
 }

}


// INITIALIZE THEME

if(document.readyState === 'loading'){
 document.addEventListener('DOMContentLoaded', applySavedTheme);
}else{
 applySavedTheme();
}

// ========================================
// END THEME MANAGEMENT
// ========================================

// ==================================
// PAGE NAVIGATION
// ==================================

function showPage(page,btn){

 const currentUser=JSON.parse(
  sessionStorage.getItem('habibCurrentUser')||'null'
 );

 // ADMIN ACCESS PROTECTION
 if(page==='admin' && (!currentUser || currentUser.role!=='admin')){
  alert('Admin Panel শুধু Admin ব্যবহার করতে পারবেন।');
  return;
 }

 // HIDE ALL PAGES
 ['dashboard','products','sales','purchase','customers','suppliers','expenses','reports','settings','payments','ledger','stock','backup','services','admin','coming'].forEach(id=>{
  document.getElementById(id).style.display='none';
 });

 // SHOW SELECTED PAGE
 if(['dashboard','products','sales','purchase','customers','suppliers','expenses','reports','settings','payments','ledger','stock','backup','services','admin'].includes(page)){
  document.getElementById(page).style.display='block';
 }else{
  document.getElementById('coming').style.display='block';
  document.getElementById('comingTitle').textContent=btn?btn.textContent:page;
 }

 // NAVIGATION ACTIVE STATE
 document.querySelectorAll('.nav').forEach(b=>b.classList.remove('active'));

 if(btn)btn.classList.add('active');

 // SALES PAGE
 if(page==='sales'){
  refreshProductOptions();
  renderSaleCustomerOptions();
  renderCart();
  renderSalesHistory();
 }

 // PURCHASE PAGE
 if(page==='purchase'){
  refreshPurchaseProducts();
  renderPurchaseCart();
  renderPurchaseHistory();
 }

 // CUSTOMERS PAGE
 if(page==='customers'){
  renderCustomers();
 }

 // SUPPLIERS PAGE
 if(page==='suppliers'){
  renderSuppliers();
 }

 // EXPENSES PAGE
 if(page==='expenses'){
  renderExpenses();
 }

 // SHOP SETTINGS PAGE
 if(page==='settings'){
  loadShopSettings();
 }

 // PAYMENTS PAGE
 if(page==='payments'){
  renderDuePayments();
 }

 // CUSTOMER LEDGER PAGE
 if(page==='ledger'){
  renderCustomerLedger();
 }

 // STOCK PAGE
 if(page==='stock'){
  renderStockManagement();
 }

 // ADMIN PAGE
 if(page==='admin'){
  renderUserList();
 }

 // SERVICES PAGE
 if(page==='services'){

  renderServiceCustomerOptions();

  renderServiceHistory();

  const dateField=document.getElementById('serviceDate');

  if(dateField&&!dateField.value){
   dateField.value=today();
  }

 }

 // SAVE LAST ACTIVE PAGE
 localStorage.setItem('lastActivePage', page);
}

// ========================================
// END PAGE NAVIGATION
// ========================================



// ==================================
// HTML ESCAPE SECURITY FUNCTION
// ==================================

function escapeHTML(value){

 return String(value).replace(/[&<>"']/g,function(char){

  return {
   '&':'&amp;',
   '<':'&lt;',
   '>':'&gt;',
   '"':'&quot;',
   "'":'&#39;'
  }[char];

 });

}

// ========================================
// END COMMON JS
// ========================================
