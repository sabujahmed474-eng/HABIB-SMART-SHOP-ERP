
function createNewUser(){

 const username=document.getElementById('newUsername').value.trim();
 const password=document.getElementById('newUserPassword').value;
 const role=document.getElementById('newUserRole').value;

 if(!username||!password){
  alert('Username এবং Password দিন!');
  return;
 }

 if(password.length<6){
  alert('Password কমপক্ষে ৬ অক্ষরের হতে হবে!');
  return;
 }

 if(role==='admin'){
  alert('Admin Account শুধু মূল Admin-এর জন্য সংরক্ষিত।');
  return;
 }

 let users=JSON.parse(localStorage.getItem('habibUsers')||'[]');

 if(users.some(user=>user.username.toLowerCase()===username.toLowerCase())){
  alert('এই Username আগে থেকেই আছে!');
  return;
 }

 const permissions=Array.from(
  document.querySelectorAll('.userPermission:checked')
 ).map(input=>input.value);

 users.push({
  username:username,
  password:password,
  role:role,
  permissions:permissions,
  active:true
 });

 localStorage.setItem('habibUsers',JSON.stringify(users));

 document.getElementById('newUsername').value='';
 document.getElementById('newUserPassword').value='';

 document.querySelectorAll('.userPermission').forEach(input=>{
  input.checked=input.value==='dashboard';
 });

 renderUserList();

 alert('New User Successfully Created!');
}

// END CREATE NEW USER



function renderUserList(){

 const users=JSON.parse(localStorage.getItem('habibUsers')||'[]');
 const container=document.getElementById('userList');

 if(users.length===0){
  container.textContent='No Users Found';
  return;
 }

 container.innerHTML='';

 users.forEach((user,index)=>{

  const div=document.createElement('div');

  div.style.padding='12px';
  div.style.border='1px solid #ddd';
  div.style.margin='8px 0';
  div.style.borderRadius='8px';

  const info=document.createElement('div');
  info.textContent=user.username+' | '+user.role+' | '+(user.active?'Active':'Inactive');

  const edit=document.createElement('button');
  edit.textContent='Edit Permission';
  edit.style.margin='8px 5px 0 0';
  edit.onclick=function(){
   editUserPermissions(index);
  };

  const reset=document.createElement('button');
  reset.textContent='Reset Password';
  reset.style.margin='8px 5px 0 0';
  reset.style.background='#f59e0b';
  reset.style.color='white';
  reset.style.padding='8px 15px';
  reset.style.border='none';
  reset.style.borderRadius='5px';

  reset.onclick=function(){
   resetUserPassword(index);
  };

  const toggle=document.createElement('button');
  toggle.textContent=user.active?'Deactivate':'Activate';
  toggle.style.margin='8px 5px 0 0';
  toggle.onclick=function(){
   toggleUserStatus(index);
  };

  const remove=document.createElement('button');
  remove.textContent='Delete';
  remove.style.background='#dc3545';
  remove.style.color='white';
  remove.style.padding='8px 15px';
  remove.style.border='none';
  remove.style.borderRadius='5px';
  remove.onclick=function(){
   deleteUser(index);
  };

  div.appendChild(info);
  div.appendChild(edit);
  div.appendChild(reset);
  div.appendChild(toggle);
  div.appendChild(remove);

  container.appendChild(div);
 });
}


function editUserPermissions(index){

 const users=JSON.parse(localStorage.getItem('habibUsers')||'[]');

 const user=users[index];

 if(!user)return;

 document.querySelectorAll('.userPermission').forEach(input=>{
  input.checked=(user.permissions||[]).includes(input.value);
 });

 document.getElementById('newUsername').value=user.username;
 document.getElementById('newUserPassword').value='';

 document.getElementById('newUserRole').value=user.role;

 const button=document.querySelector(
  '#admin button[onclick="createNewUser()"]'
 );

 button.textContent='Save Permission Changes';

 button.onclick=function(){
  const permissions=Array.from(
   document.querySelectorAll('.userPermission:checked')
  ).map(input=>input.value);

  users[index].permissions=permissions;

  localStorage.setItem('habibUsers',JSON.stringify(users));

  document.getElementById('newUsername').value='';
  document.getElementById('newUserPassword').value='';

  document.querySelectorAll('.userPermission').forEach(input=>{
   input.checked=input.value==='dashboard';
  });

  button.textContent='Create User';
  button.onclick=createNewUser;

  renderUserList();

  alert('User Permission Updated Successfully!');
 };
}


function resetUserPassword(index){

 const users=JSON.parse(localStorage.getItem('habibUsers')||'[]');

 if(!users[index])return;

 const newPassword=prompt(
  'নতুন Password লিখুন (কমপক্ষে ৬ অক্ষর):'
 );

 if(newPassword===null)return;

 if(newPassword.length<6){
  alert('Password কমপক্ষে ৬ অক্ষরের হতে হবে!');
  return;
 }

 users[index].password=newPassword;

 localStorage.setItem('habibUsers',JSON.stringify(users));

 alert('Password Successfully Reset!');
}


function toggleUserStatus(index){

 const users=JSON.parse(localStorage.getItem('habibUsers')||'[]');

 if(!users[index])return;

 users[index].active=!users[index].active;

 localStorage.setItem('habibUsers',JSON.stringify(users));

 renderUserList();
}


function deleteUser(index){

 const users=JSON.parse(localStorage.getItem('habibUsers')||'[]');

 if(!users[index])return;

 if(!confirm('আপনি কি এই User Delete করতে চান?'))return;

 users.splice(index,1);

 localStorage.setItem('habibUsers',JSON.stringify(users));

 renderUserList();

 alert('User Deleted Successfully!');
}


// END USER MANAGEMENT




function applyUserPermissions(){

 const currentUser=JSON.parse(
  sessionStorage.getItem('habibCurrentUser')||'null'
 );

 if(!currentUser)return;

 const isAdmin=currentUser.role==='admin';
 const permissions=currentUser.permissions||[];

 document.querySelectorAll('button[onclick*="showPage"]').forEach(button=>{

  const match=button.getAttribute('onclick').match(/showPage\(['"]([^'"]+)/);

  if(!match)return;

  const page=match[1];

  if(isAdmin){
   button.style.display='';
  }else{
   button.style.display=
    page!=='admin'&&permissions.includes(page)?'':'none';
  }

 });

 const topBar=document.getElementById('commonTopBar');

 if(topBar){

  const adminButton=topBar.querySelector(
   'button[onclick*="showPage"]'
  );

  const isAdmin=currentUser.role==='admin';

  if(adminButton){
   adminButton.style.display=isAdmin?'':'none';
  }

  topBar.style.display='flex';
 }

}

// END ADMIN PANEL
