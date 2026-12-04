
// ==================================
// PROFIT & LOSS REPORT
// ==================================

// Initialize Report Date
document.getElementById('reportDate').value=
 new Date().toISOString().slice(0,10);


// Generate Profit & Loss Report
function generateProfitLossReport(){

 const type=document.getElementById('reportType').value;
 const selectedDate=document.getElementById('reportDate').value;

 if(!selectedDate){
  alert('Please select a report date!');
  return;
 }

 let startDate;
 let endDate;

 if(type==='daily'){
  startDate=selectedDate;
  endDate=selectedDate;
 }else if(type==='monthly'){
  startDate=selectedDate.substring(0,7)+'-01';

  const d=new Date(
   Number(selectedDate.substring(0,4)),
   Number(selectedDate.substring(5,7)),
   0
  );

  endDate=startDate.substring(0,7)+'-'+
   String(d.getDate()).padStart(2,'0');

 }else{
  startDate=selectedDate.substring(0,4)+'-01-01';
  endDate=selectedDate.substring(0,4)+'-12-31';
 }

 // PRODUCT SALES
 const periodSales=sales.filter(s=>
  s.date>=startDate && s.date<=endDate
 );

 // SERVICE RECORDS
 const services=JSON.parse(
  localStorage.getItem('habibServices')||'[]'
 );

 const periodServices=services.filter(s=>
  s.date>=startDate && s.date<=endDate
 );

 // ORDINARY EXPENSES
 const periodExpenses=expenses.filter(e=>
  e.date>=startDate && e.date<=endDate
 );

 // PRODUCT SALES INCOME
 const productSalesIncome=periodSales.reduce((sum,s)=>
  sum+Number(s.total||0),0
 );

 // SERVICE INCOME
 const serviceIncome=periodServices.reduce((sum,s)=>
  sum+Number(s.total??s.totalCharge??s.charge??0),0
 );

 // TOTAL INCOME
 const totalSales=productSalesIncome+serviceIncome;

 // SOLD PRODUCT PURCHASE COST
 let productCost=0;
 let missingCost=false;

 periodSales.forEach(s=>{

  (s.items||[]).forEach(item=>{

   if(item.purchase===undefined ||
      item.purchase===null ||
      item.purchase===''){

    missingCost=true;

   }else{

    if(item.costTotal!==undefined){
     productCost+=Number(item.costTotal)||0;
    }else if(item.unitCost!==undefined){
     productCost+=
      Number(item.unitCost)*Number(item.quantity||0);
    }else if(item.purchase!==undefined){
     productCost+=
      Number(item.purchase)*Number(item.quantity||0);
    }else{
     missingCost=true;
    }

   }

  });

 });

 // SERVICE RAW MATERIAL COST
 const serviceMaterialCost=periodServices.reduce((sum,s)=>
  sum+Number(s.materialCost||0),0
 );

 // TOTAL PURCHASE INVESTMENT
 const totalCost=productCost+serviceMaterialCost;

 // ORDINARY EXPENSES ONLY
 const totalExpenses=periodExpenses.reduce((sum,e)=>
  sum+Number(e.amount||0),0
 );

 // PROFIT CALCULATION
 const grossProfit=totalSales-totalCost;
 const netProfit=grossProfit-totalExpenses;

 // REPORT DISPLAY
 document.getElementById('reportSales').textContent=
  money(totalSales);

 document.getElementById('reportCost').textContent=
  missingCost?'Incomplete':money(totalCost);

 document.getElementById('reportGrossProfit').textContent=
  missingCost?'Incomplete':money(grossProfit);

 document.getElementById('reportExpenses').textContent=
  money(totalExpenses);

 document.getElementById('reportNetProfit').textContent=
  missingCost?'Incomplete':money(netProfit);

 // REPORT PERIOD
 let label='';

 if(type==='daily'){
  label='Daily Report: '+selectedDate;
 }else if(type==='monthly'){
  label='Monthly Report: '+selectedDate.substring(0,7);
 }else{
  label='Yearly Report: '+selectedDate.substring(0,4);
 }

 document.getElementById('reportPeriodLabel').textContent=label;
}


// Update Profit & Loss Print Header
function updateProfitLossPrintHeader(){

 let settings={};

 try{
  settings=JSON.parse(
   localStorage.getItem('habibShopSettings') || '{}'
  );
 }catch(error){
  settings={};
 }

 const name=settings.name || 'Your Shop Name';
 const address=settings.address || '';
 const phone=settings.phone || '';
 const email=settings.email || '';

 const logo=document.getElementById('profitLossPrintLogo');

 document.getElementById('profitLossPrintShopName').textContent=name;

 document.getElementById('profitLossPrintAddress').textContent=address;

 document.getElementById('profitLossPrintContact').textContent=
  [phone,email].filter(Boolean).join(' | ');

 if(settings.logo){
  logo.src=settings.logo;
  logo.style.display='block';
 }else{
  logo.style.display='none';
 }
}


// Print Profit & Loss Report
async function printProfitLossReport(){

 const report=document.getElementById('profitLossPrintArea');

 if(!report){
  alert('Profit & Loss Report not found!');
  return;
 }

 updateProfitLossPrintHeader();

 const logo=document.getElementById('profitLossPrintLogo');

 if(logo && logo.src && !logo.complete){
  await new Promise(resolve=>{
   logo.onload=resolve;
   logo.onerror=resolve;
  });
 }

 window.print();
}


// Download Profit & Loss PDF
function downloadProfitLossPDF(){

 const report=document.getElementById('profitLossPrintArea');

 if(!report){
  alert('Profit & Loss Report not found!');
  return;
 }

 updateProfitLossPrintHeader();
 window.print();
}

// ========================================
// END PROFIT & LOSS REPORT
// ========================================
