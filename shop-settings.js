
// ==================================
// SHOP SETTINGS
// ==================================

function saveShopSettings(){

 shopSettings = {
  name:document.getElementById('shopName').value,
  phone:document.getElementById('shopPhone').value,
  email:document.getElementById('shopEmail').value,
  website:document.getElementById('shopWebsite').value,
  address:document.getElementById('shopAddress').value,
  footer:document.getElementById('shopFooter').value,
  logo:shopSettings.logo||''
 };

 localStorage.setItem(
  'habibShopSettings',
  JSON.stringify(shopSettings)
 );

 alert('Shop Settings Saved Successfully!');
}


// Load Shop Settings
function loadShopSettings(){

 document.getElementById('shopName').value=shopSettings.name||'';
 document.getElementById('shopPhone').value=shopSettings.phone||'';
 document.getElementById('shopEmail').value=shopSettings.email||'';
 document.getElementById('shopWebsite').value=shopSettings.website||'';
 document.getElementById('shopAddress').value=shopSettings.address||'';
 document.getElementById('shopFooter').value=shopSettings.footer||'';

 const logoPreview=document.getElementById('shopLogoPreview');

 if(shopSettings.logo){
  logoPreview.src=shopSettings.logo;
  logoPreview.style.display='block';
 }else{
  logoPreview.style.display='none';
 }
}


// Preview Shop Logo
function previewShopLogo(input){

 const file=input.files[0];

 if(!file)return;

 if(!file.type.startsWith('image/')){
  alert('Please select an image file!');
  input.value='';
  return;
 }

 const reader=new FileReader();

 reader.onload=function(e){

  shopSettings.logo=e.target.result;

  const img=document.getElementById('shopLogoPreview');

  img.src=e.target.result;
  img.style.display='block';

 };

 reader.readAsDataURL(file);
}


// Preview Shop Settings
function previewShopSettings(){

 const name=document.getElementById('shopName').value || 'Your Shop Name';
 const phone=document.getElementById('shopPhone').value || 'Not Provided';
 const email=document.getElementById('shopEmail').value || 'Not Provided';
 const website=document.getElementById('shopWebsite').value || 'Not Provided';
 const address=document.getElementById('shopAddress').value || 'Not Provided';
 const footer=document.getElementById('shopFooter').value || 'Thank you for shopping with us!';

 const preview=window.open('', '_blank', 'width=600,height=700');

 if(!preview){
  alert('Preview blocked! Please allow pop-ups in your browser.');
  return;
 }

 preview.document.write(`
  <!DOCTYPE html>
  <html>
  <head>
   <meta charset="UTF-8">
   <title>Shop Profile Preview</title>
   <style>
    body{font-family:Arial,sans-serif;background:#f1f5f9;padding:25px;color:#1e293b}
    .card{max-width:480px;margin:20px auto;background:white;padding:30px;border-radius:12px;text-align:center;box-shadow:0 4px 15px #0001}
    h1{color:#2563eb;margin-bottom:20px}
    p{line-height:1.7;overflow-wrap:anywhere}
    .footer{margin-top:25px;padding-top:15px;border-top:1px solid #ddd;color:#64748b}
   </style>
  </head>
  <body>
   <div class="card">
    <h1>${escapeHTML(name)}</h1>
    <p><b>Phone:</b> ${escapeHTML(phone)}</p>
    <p><b>Email:</b> ${escapeHTML(email)}</p>
    <p><b>Website:</b> ${escapeHTML(website)}</p>
    <p><b>Address:</b> ${escapeHTML(address)}</p>
    <div class="footer">${escapeHTML(footer)}</div>
   </div>
  </body>
  </html>
 `);

 preview.document.close();
}


// ========================================
// END SHOP SETTINGS
// ========================================
