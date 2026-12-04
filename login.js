
function initializeLogin(){

 const loginScreen=document.getElementById('loginScreen');

 const loggedIn=sessionStorage.getItem('habibLoggedIn');

 if(loggedIn==='admin'||loggedIn==='staff'){

  const currentUser=JSON.parse(
   sessionStorage.getItem('habibCurrentUser')||'null'
  );

  if(!currentUser){
   sessionStorage.removeItem('habibLoggedIn');
   loginScreen.style.display='flex';
   checkAdminSetup();
   return;
  }

  loginScreen.style.display='none';
  applyUserPermissions();

  const lastPage=localStorage.getItem('lastActivePage')||'dashboard';

  const allowedPages=[
   'dashboard','products','sales','purchase','customers',
   'suppliers','expenses','reports','settings','payments',
   'ledger','stock','backup','services','admin'
  ];

  if(allowedPages.includes(lastPage)){

   const pageButton=Array.from(
    document.querySelectorAll('.nav')
   ).find(b=>
    b.getAttribute('onclick')==="showPage('"+lastPage+"',this)"
   );

   showPage(lastPage,pageButton);

  }else{

   showPage('dashboard',null);

  }

 }else{

  loginScreen.style.display='flex';
  checkAdminSetup();

 }
}

function logoutUser(){

 if(!confirm('আপনি কি Logout করতে চান?')){
  return;
 }

 sessionStorage.removeItem('habibLoggedIn');
 sessionStorage.removeItem('habibCurrentUser');

 document.getElementById('loginUsername').value='';
 document.getElementById('loginPassword').value='';
 document.getElementById('loginMessage').textContent='';

 document.getElementById('loginScreen').style.display='flex';

 checkAdminSetup();

 alert('Logout Successfully Completed!');
}

window.logoutUser=logoutUser;
