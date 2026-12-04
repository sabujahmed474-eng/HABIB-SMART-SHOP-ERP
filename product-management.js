
// ==================================
// PRODUCT FORM SUBMIT EVENT
// ==================================

document.getElementById('productForm').addEventListener('submit',function(e){
 e.preventDefault();

 const product={
  name:document.getElementById('name').value.trim(),
  code:document.getElementById('code').value.trim(),
  purchase:Number(document.getElementById('purchasePrice').value),
  selling:Number(document.getElementById('selling').value),
  quantity:Number(document.getElementById('quantity').value)
 };

 if(products.some((p,i)=>p.code.toLowerCase()===product.code.toLowerCase()&&i!==editIndex)){
  alert('এই Product Code আগে থেকেই আছে!');
  return;
 }

 if(editIndex>=0){

  const oldProduct=products[editIndex];

  product.avgPurchaseCost=
   Number(oldProduct.avgPurchaseCost)||
   Number(oldProduct.purchase)||0;

  product.stockValue=
   Number(oldProduct.stockValue)||
   (Number(oldProduct.quantity)||0)*product.avgPurchaseCost;

  products[editIndex]=product;

  alert('Product Updated Successfully!');

 }else{

  product.avgPurchaseCost=product.purchase;
  product.stockValue=product.quantity*product.purchase;

  products.push(product);

  alert('Product Added Successfully!');
 }

 editIndex=-1;
 this.reset();

 document.getElementById('formTitle').textContent='➕ Add New Product';
 document.getElementById('submitBtn').textContent='➕ Add Product';
 document.getElementById('cancelBtn').style.display='none';

 saveProducts();
 renderProducts();
 refreshProductOptions();
 refreshPurchaseProducts();
 updateDashboard();
});


// ==================================
// RENDER PRODUCTS
// ==================================

function renderProducts(){

 const search=document.getElementById('search').value.toLowerCase();
 const list=document.getElementById('productList');
 list.innerHTML='';

 const filtered=products.map((p,i)=>({...p,index:i}))
 .filter(p=>
  String(p.name||'').toLowerCase().includes(search)||
  String(p.code||'').toLowerCase().includes(search)
 );

 if(filtered.length===0){
  list.innerHTML='<tr><td colspan="6" class="empty">কোনো পণ্য পাওয়া যায়নি</td></tr>';
  return;
 }

 filtered.forEach(p=>{
  const tr=document.createElement('tr');

  [p.name,p.code,money(p.avgPurchaseCost),money(p.selling),p.quantity].forEach(v=>{
   const td=document.createElement('td');
   td.textContent=v;
   tr.appendChild(td);
  });

  const td=document.createElement('td');
  td.className='action';

  const edit=document.createElement('button');
  edit.className='secondary';
  edit.textContent='Edit';
  edit.onclick=()=>editProduct(p.index);

  const del=document.createElement('button');
  del.className='danger';
  del.textContent='Delete';
  del.onclick=()=>removeProduct(p.index);

  td.append(edit,del);
  tr.appendChild(td);
  list.appendChild(tr);
 });
}


// ==================================
// EDIT PRODUCT
// ==================================

function editProduct(i){
 const p=products[i];

 editIndex=i;

 document.getElementById('name').value=p.name;
 document.getElementById('code').value=p.code;
 document.getElementById('purchasePrice').value=p.purchase;
 document.getElementById('selling').value=p.selling;
 document.getElementById('quantity').value=p.quantity;

 document.getElementById('formTitle').textContent='✏️ Edit Product';
 document.getElementById('submitBtn').textContent='Save Changes';
 document.getElementById('cancelBtn').style.display='inline-block';

 window.scrollTo(0,0);
}


// ==================================
// CANCEL PRODUCT EDIT
// ==================================

function cancelEdit(){
 editIndex=-1;

 document.getElementById('productForm').reset();
 document.getElementById('formTitle').textContent='➕ Add New Product';
 document.getElementById('submitBtn').textContent='➕ Add Product';
 document.getElementById('cancelBtn').style.display='none';
}


// ==================================
// REMOVE PRODUCT
// ==================================

function removeProduct(i){
 if(confirm('আপনি কি এই পণ্যটি মুছে ফেলতে চান?')){
  if(editIndex===i)cancelEdit();

  products.splice(i,1);

  saveProducts();
  renderProducts();
  refreshProductOptions();
  refreshPurchaseProducts();
  updateDashboard();
 }
}


// ========================================
// END PRODUCT MANAGEMENT
// ========================================
