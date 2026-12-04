// ==================================
// INITIALIZE ERP
// ==================================

document.getElementById('saleDate').value=today();
document.getElementById('purchaseDate').value=today();

initializeLogin();
runAutomaticBackup();

renderProducts();
updateDashboard();

refreshProductOptions();
renderSalesHistory();
renderCart();

refreshPurchaseProducts();
renderPurchaseCart();
renderPurchaseHistory();

renderCustomers();
renderSuppliers();