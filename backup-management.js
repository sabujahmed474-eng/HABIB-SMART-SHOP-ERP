// ==================================
// BACKUP MANAGEMENT
// ==================================


// ==================================
// DOWNLOAD BACKUP
// ==================================

function downloadBackup(){

 const backupKeys=[
  'habibProducts',
  'habibSales',
  'habibPurchases',
  'habibCustomers',
  'habibSuppliers',
  'habibExpenses',
  'habibShopSettings',
  'habibDuePayments',
  'habibStockAdjustments'
 ];

 const backupData={};

 backupKeys.forEach(key=>{
  const value=localStorage.getItem(key);

  if(value!==null){
   try{
    backupData[key]=JSON.parse(value);
   }catch(error){
    backupData[key]=value;
   }
  }
 });

 const backup={
  appName:'Habib Smart Shop ERP',
  version:1,
  backupDate:new Date().toISOString(),
  data:backupData
 };

 const blob=new Blob(
  [JSON.stringify(backup,null,2)],
  {type:'application/json'}
 );

 const url=URL.createObjectURL(blob);

 const link=document.createElement('a');
 link.href=url;
 link.download='Habib_Smart_Shop_Backup_'+
  new Date().toISOString().slice(0,10)+'.json';

 document.body.appendChild(link);
 link.click();
 document.body.removeChild(link);

 URL.revokeObjectURL(url);

 alert('Backup Successfully Downloaded!');
}


// ==================================
// RESTORE BACKUP
// ==================================

function restoreBackup(){

 const fileInput=document.getElementById('restoreFile');
 const file=fileInput.files[0];

 if(!file){
  alert('প্রথমে একটি Backup File নির্বাচন করুন।');
  return;
 }

 const reader=new FileReader();

 reader.onload=function(event){

  try{

   const backup=JSON.parse(event.target.result);

   if(
    backup.appName!=='Habib Smart Shop ERP'||
    !backup.data||
    typeof backup.data!=='object'
   ){
    alert('এটি সঠিক Habib Smart Shop Backup File নয়!');
    return;
   }

   const requiredKeys=[
    'habibProducts',
    'habibSales',
    'habibPurchases',
    'habibCustomers',
    'habibSuppliers',
    'habibExpenses',
    'habibShopSettings',
    'habibDuePayments',
    'habibStockAdjustments'
   ];

   for(const key of requiredKeys){
    if(
     backup.data[key]!==undefined&&
     !Array.isArray(backup.data[key])&&
     typeof backup.data[key]!=='object'
    ){
     alert('Backup File-এর তথ্য সঠিক নয়: '+key);
     return;
    }
   }

   if(!confirm(
    'Restore করলে বর্তমান ERP-এর তথ্য পরিবর্তিত হবে।\n'+
    'আপনি কি নিশ্চিত?'
   )){
    return;
   }

   const safetyData={};

   requiredKeys.forEach(key=>{
    safetyData[key]=localStorage.getItem(key);
   });

   const safetyBackup={
    appName:'Habib Smart Shop ERP',
    version:1,
    backupDate:new Date().toISOString(),
    data:{}
   };

   requiredKeys.forEach(key=>{
    const oldValue=safetyData[key];

    if(oldValue!==null){
     safetyBackup.data[key]=JSON.parse(oldValue);
    }
   });

   const safetyBlob=new Blob(
    [JSON.stringify(safetyBackup,null,2)],
    {type:'application/json'}
   );

   const safetyUrl=URL.createObjectURL(safetyBlob);

   const safetyLink=document.createElement('a');
   safetyLink.href=safetyUrl;
   safetyLink.download='Habib_Safety_Backup_'+
    new Date().toISOString().replace(/[:.]/g,'-')+'.json';

   document.body.appendChild(safetyLink);
   safetyLink.click();
   document.body.removeChild(safetyLink);

   URL.revokeObjectURL(safetyUrl);

   try{

    requiredKeys.forEach(key=>{
     if(backup.data[key]!==undefined){
      localStorage.setItem(
       key,
       JSON.stringify(backup.data[key])
      );
     }else{
      localStorage.removeItem(key);
     }
    });

   }catch(error){

    requiredKeys.forEach(key=>{
     const oldValue=safetyData[key];

     if(oldValue===null){
      localStorage.removeItem(key);
     }else{
      localStorage.setItem(key,oldValue);
     }
    });

    throw error;
   }

   alert('Restore Successfully Completed!');

   location.reload();

  }catch(error){
   alert('Restore ব্যর্থ হয়েছে! Backup File পরীক্ষা করুন।');
   console.error(error);
  }

 };

 reader.readAsText(file);
}


// ==================================
// RESTORE BACKUP GLOBAL ACCESS
// ==================================

window.restoreBackup=restoreBackup;


// ==================================
// RUN AUTOMATIC BACKUP
// ==================================

function runAutomaticBackup(){

 const backupKeys=[
  'habibProducts',
  'habibSales',
  'habibPurchases',
  'habibCustomers',
  'habibSuppliers',
  'habibExpenses',
  'habibShopSettings',
  'habibDuePayments',
  'habibStockAdjustments'
 ];

 const now=new Date();

 const today=
  now.getFullYear()+'-'+
  String(now.getMonth()+1).padStart(2,'0')+'-'+
  String(now.getDate()).padStart(2,'0');

 let history=[];

 try{
  history=JSON.parse(
   localStorage.getItem('habibAutoBackups')||'[]'
  );
 }catch(error){
  history=[];
 }

 if(history.some(item=>item.date===today)){
  renderBackupHistory();
  return;
 }

 const backupData={};

 backupKeys.forEach(key=>{
  const value=localStorage.getItem(key);

  if(value!==null){
   backupData[key]=JSON.parse(value);
  }
 });

 const backup={
  appName:'Habib Smart Shop ERP',
  version:1,
  backupDate:now.toISOString(),
  date:today,
  data:backupData
 };

 history.unshift(backup);
 history=history.slice(0,7);

 try{
  localStorage.setItem(
   'habibAutoBackups',
   JSON.stringify(history)
  );

  renderBackupHistory();

 }catch(error){
  console.error('Automatic Backup Failed:',error);
 }
}
// ========================================
// RENDER AUTOMATIC BACKUP HISTORY
// ========================================

function renderBackupHistory(){

 const container=document.getElementById('backupHistory');

 if(!container)return;

 let history=[];

 try{
  history=JSON.parse(
   localStorage.getItem('habibAutoBackups')||'[]'
  );
 }catch(error){
  history=[];
 }

 if(!Array.isArray(history)||history.length===0){
  container.textContent='No Automatic Backup Yet';
  return;
 }

 container.innerHTML='';

 history.forEach((item,index)=>{

  const div=document.createElement('div');
  div.style.margin='10px 0';
  div.style.padding='10px';
  div.style.border='1px solid #ddd';
  div.style.borderRadius='8px';

  const title=document.createElement('span');
  title.textContent='Automatic Backup - '+item.date+' ';

  const button=document.createElement('button');
  button.textContent='Restore';
  button.className='primary';

  button.addEventListener('click',function(){
   restoreAutoBackup(index);
  });

  div.appendChild(title);
  div.appendChild(button);

  container.appendChild(div);
 });
}


// ==================================
// RESTORE AUTOMATIC BACKUP
// ==================================

function restoreAutoBackup(index){

 let history=[];

 try{
  history=JSON.parse(
   localStorage.getItem('habibAutoBackups')||'[]'
  );
 }catch(error){
  alert('Backup History পড়া যাচ্ছে না!');
  return;
 }

 const backup=history[index];

 if(!backup||!backup.data||typeof backup.data!=='object'){
  alert('Backup তথ্য সঠিক নয়!');
  return;
 }

 if(!confirm(
  'আপনি কি '+backup.date+' তারিখের Backup Restore করতে চান?\n\nবর্তমান তথ্য পরিবর্তিত হবে।'
 )){
  return;
 }

 const requiredKeys=[
  'habibProducts',
  'habibSales',
  'habibPurchases',
  'habibCustomers',
  'habibSuppliers',
  'habibExpenses',
  'habibShopSettings',
  'habibDuePayments',
  'habibStockAdjustments'
 ];

 const safetyData={};

 requiredKeys.forEach(key=>{
  safetyData[key]=localStorage.getItem(key);
 });

 try{

  const safetyBackup={
   appName:'Habib Smart Shop ERP',
   version:1,
   backupDate:new Date().toISOString(),
   data:{}
  };

  requiredKeys.forEach(key=>{
   const value=safetyData[key];

   if(value!==null){
    safetyBackup.data[key]=JSON.parse(value);
   }
  });

  const blob=new Blob(
   [JSON.stringify(safetyBackup,null,2)],
   {type:'application/json'}
  );

  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');

  link.href=url;
  link.download='Habib_Safety_Backup_'+Date.now()+'.json';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);

  try{

   requiredKeys.forEach(key=>{

    if(backup.data[key]!==undefined){
     localStorage.setItem(
      key,
      JSON.stringify(backup.data[key])
     );
    }else{
     localStorage.removeItem(key);
    }

   });

  }catch(error){

   requiredKeys.forEach(key=>{
    if(safetyData[key]===null){
     localStorage.removeItem(key);
    }else{
     localStorage.setItem(key,safetyData[key]);
    }
   });

   throw error;
  }

  alert('Automatic Backup Successfully Restored!');
  location.reload();

 }catch(error){

  alert('Restore ব্যর্থ হয়েছে! বর্তমান তথ্য আগের অবস্থায় ফিরিয়ে আনা হয়েছে।');
  console.error(error);

 }
}


// ========================================
// END BACKUP MANAGEMENT
// ========================================