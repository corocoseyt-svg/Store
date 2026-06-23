// ===== حماية الصفحة =====
if (localStorage.getItem('kirastore_admin') !== 'true') {
    window.location.href = 'login.html';
}

// ===== المنتجات =====
const STORAGE_KEY = 'kirastore_products';
const BANK_KEY = 'kirastore_bank';
const ORDERS_KEY = 'kirastore_orders';

function getProducts() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function saveProducts(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function getBankInfo() {
    const data = localStorage.getItem(BANK_KEY);
    return data ? JSON.parse(data) : null;
}

function getOrders() {
    const data = localStorage.getItem(ORDERS_KEY);
    return data ? JSON.parse(data) : [];
}

// ===== تبويبات =====
function switchTab(name) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    
    document.querySelector(`.tab[onclick*="${name}"]`).classList.add('active');
    document.getElementById(`tab-${name}`).classList.add('active');
}

// ===== عرض المنتجات =====
function displayAdminProducts() {
    const container = document.getElementById('adminProducts');
    if (!container) return;

    const products = getProducts();

    if (products.length === 0) {
        container.innerHTML = '<p>لم تضف أي منتج بعد</p>';
        return;
    }

    container.innerHTML = products.map((p, i) => `
        <div class="admin-product-item">
            <img src="${p.image || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=60&h=60&fit=crop'}"
                 alt="${p.name}"
                 onerror="this.src='https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=60&h=60&fit=crop'">
            <div class="info">
                <h4>${p.name}</h4>
                <span>${Number(p.price).toLocaleString()} ريال</span>
                ${p.desc ? `<p>${p.desc}</p>` : ''}
            </div>
            <button class="delete-btn" onclick="deleteProduct(${i})">حذف</button>
        </div>
    `).join('');
}

// ===== إضافة منتج =====
function addProduct(event) {
    event.preventDefault();

    const name = document.getElementById('productName').value.trim();
    const price = document.getElementById('productPrice').value;
    const image = document.getElementById('productImage').value.trim();
    const desc = document.getElementById('productDesc').value.trim();

    if (!name || !price) {
        alert('⚠️ الرجاء إدخال اسم المنتج والسعر');
        return;
    }

    const products = getProducts();
    products.push({ name, price, image, desc });
    saveProducts(products);
    document.getElementById('productForm').reset();
    displayAdminProducts();
    showToast('✅ تم إضافة المنتج بنجاح');
}

// ===== حذف منتج =====
function deleteProduct(index) {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    const products = getProducts();
    products.splice(index, 1);
    saveProducts(products);
    displayAdminProducts();
    showToast('🗑️ تم حذف المنتج');
}

// ===== إدارة الحساب البنكي =====
function displayBankInfo() {
    const display = document.getElementById('savedBankDisplay');
    const bank = getBankInfo();
    
    if (bank) {
        display.innerHTML = `
            <div style="background:#f0fff4;border:2px solid #00b894;border-radius:12px;padding:20px;margin-top:16px;">
                <h4 style="color:#00b894;margin-bottom:12px;">✅ تم حفظ معلومات الحساب البنكي</h4>
                <p><strong>البنك:</strong> ${bank.bankName}</p>
                <p><strong>صاحب الحساب:</strong> ${bank.accountHolder}</p>
                <p><strong>IBAN:</strong> ${bank.iban}</p>
                ${bank.accountNumber ? `<p><strong>رقم الحساب:</strong> ${bank.accountNumber}</p>` : ''}
            </div>
        `;
    } else {
        display.innerHTML = '';
    }
}

function saveBankInfo(event) {
    event.preventDefault();
    
    const bankName = document.getElementById('bankName').value.trim();
    const accountHolder = document.getElementById('accountHolder').value.trim();
    const iban = document.getElementById('iban').value.trim();
    const accountNumber = document.getElementById('accountNumber').value.trim();

    if (!bankName || !accountHolder || !iban) {
        alert('⚠️ الرجاء تعبئة الحقول المطلوبة');
        return;
    }

    const bankInfo = { bankName, accountHolder, iban, accountNumber };
    localStorage.setItem(BANK_KEY, JSON.stringify(bankInfo));
    displayBankInfo();
    showToast('✅ تم حفظ معلومات الحساب البنكي');

    // إعادة تعبئة الحقول بالبيانات المحفوظة
    document.getElementById('bankForm').reset();
}

// ===== عرض الطلبات =====
function displayOrders() {
    const container = document.getElementById('ordersList');
    if (!container) return;

    const orders = getOrders();

    if (orders.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:40px;">لا توجد طلبات حتى الآن</p>';
        return;
    }

    container.innerHTML = orders.map((order, i) => `
        <div class="order-card">
            <div class="order-header">
                <span class="order-number">طلب #${i + 1}</span>
                <span class="order-status ${order.status}">${order.status === 'paid' ? '✅ مدفوع' : '⏳ قيد المراجعة'}</span>
            </div>
            <div class="order-body">
                <div class="order-info">
                    <p><strong>👤 المشتري:</strong> ${order.customerName}</p>
                    <p><strong>📞 الهاتف:</strong> ${order.phone}</p>
                    <p><strong>📍 العنوان:</strong> ${order.address}</p>
                    <p><strong>💳 طريقة الدفع:</strong> ${order.paymentMethod}</p>
                    <p><strong>📅 التاريخ:</strong> ${order.date}</p>
                </div>
                <div class="order-items">
                    <h4>المنتجات:</h4>
                    ${order.items.map(item => `
                        <div class="order-item">
                            <span>${item.name} × ${item.qty}</span>
                            <span>${(item.price * item.qty).toLocaleString()} ريال</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-total">
                    <strong>الإجمالي: ${order.total.toLocaleString()} ريال</strong>
                </div>
                <div class="order-actions">
                    <button class="delete-btn" onclick="deleteOrder(${i})" style="background:#fee;color:#ff4757;">حذف الطلب</button>
                </div>
            </div>
        </div>
    `).join('');
}

function deleteOrder(index) {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;
    const orders = getOrders();
    orders.splice(index, 1);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    displayOrders();
    showToast('🗑️ تم حذف الطلب');
}

// ===== تسجيل الخروج =====
function logout() {
    localStorage.removeItem('kirastore_admin');
    window.location.href = 'login.html';
}

// ===== رسالة توست =====
function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== التهيئة =====
document.addEventListener('DOMContentLoaded', function() {
    displayAdminProducts();
    displayBankInfo();
    displayOrders();

    const form = document.getElementById('productForm');
    if (form) form.addEventListener('submit', addProduct);

    const bankForm = document.getElementById('bankForm');
    if (bankForm) {
        bankForm.addEventListener('submit', saveBankInfo);
        
        // تعبئة الحقول إن كانت موجودة مسبقاً
        const bank = getBankInfo();
        if (bank) {
            document.getElementById('bankName').value = bank.bankName || '';
            document.getElementById('accountHolder').value = bank.accountHolder || '';
            document.getElementById('iban').value = bank.iban || '';
            document.getElementById('accountNumber').value = bank.accountNumber || '';
        }
    }
});
