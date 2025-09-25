// ===================== CONFIG =====================
const API_URL = "http://localhost:3000";

// ===================== AUTH =====================
function updateAuthButtons() {
    const userId = localStorage.getItem('userId');
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const logoutLink = document.getElementById('logout-link');

    if (userId) {
        if (logoutLink) logoutLink.style.display = 'block';
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
    } else {
        if (logoutLink) logoutLink.style.display = 'none';
        if (loginLink) loginLink.style.display = 'block';
        if (registerLink) registerLink.style.display = 'block';
    }
}

function login() {
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.userId) {
            localStorage.setItem("userId", data.userId);
            localStorage.setItem("role", data.role);
            alert(data.message);
            updateAuthButtons();
            setTimeout(() => window.location.href = 'index.html', 500);
        } else {
            alert(data.error);
        }
    })
    .catch(err => console.error("❌ Lỗi đăng nhập:", err));
}

function logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    alert("Bạn đã đăng xuất!");
    updateAuthButtons();
    setTimeout(() => window.location.href = 'index.html', 500);
}

// ===================== CART =====================
function loadCartCount() {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    fetch(`${API_URL}/cart/${userId}`)
        .then(res => res.json())
        .then(data => {
            const totalCount = data.reduce((sum, item) => sum + (item.Quantity || 0), 0);
            const cartCountElement = document.getElementById("cart-count");
            if (cartCountElement) {
                cartCountElement.innerText = totalCount;
            }
        })
        .catch(err => console.error("❌ Lỗi loadCartCount:", err));
}

function loadCart() {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    fetch(`${API_URL}/cart/${userId}`)
        .then(res => res.json())
        .then(async cartItems => {
            const cartContainer = document.getElementById("cart-container");
            cartContainer.innerHTML = "";
            let total = 0;

            for (const item of cartItems) {
                const productRes = await fetch(`${API_URL}/products/${item.ProductId}`);
                const product = await productRes.json();

                const itemTotal = product.price * item.Quantity;
                total += itemTotal;

                cartContainer.innerHTML += `
                    <tr>
                        <td>
                            <div class="d-flex align-items-center">
                                <img src="${product.image || 'no-image.jpg'}" class="cart-item-img me-2">
                                <span>${product.name}</span>
                            </div>
                        </td>
                        <td>${product.price.toLocaleString()} VNĐ</td>
                        <td>
                            <div class="d-flex align-items-center">
                                <button class="btn btn-sm btn-outline-secondary me-2" onclick="updateQuantity(${item.ProductId}, ${item.Quantity - 1})">-</button>
                                <span>${item.Quantity}</span>
                                <button class="btn btn-sm btn-outline-secondary ms-2" onclick="updateQuantity(${item.ProductId}, ${item.Quantity + 1})">+</button>
                            </div>
                        </td>
                        <td>${itemTotal.toLocaleString()} VNĐ</td>
                        <td>
                            <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.ProductId})">Xóa</button>
                        </td>
                    </tr>
                `;
            }

            document.getElementById("total-price").innerText = total.toLocaleString();
        })
        .catch(err => console.error("❌ Lỗi loadCart:", err));
}

function removeFromCart(productId) {
    const userId = localStorage.getItem("userId");
    if (!userId) {
        alert("Bạn cần đăng nhập!");
        return;
    }

    fetch(`${API_URL}/cart/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: parseInt(userId), productId: parseInt(productId) })
    })
    .then(res => res.json())
    .then(data => {
        if (data.message) {
            alert(data.message);
            loadCart();
            loadCartCount();
        } else {
            alert("❌ " + data.error);
        }
    })
    .catch(err => console.error("❌ Lỗi removeFromCart:", err));
}

function checkout() {
    alert('Chức năng thanh toán chưa được triển khai.');
}

// ===================== INDEX (trang chủ) =====================
function loadProductsForIndex() {
    fetch(`${API_URL}/products`)
        .then(response => response.json())
        .then(data => {
            const productList = document.getElementById('product-list');
            if (!productList) return;
            productList.innerHTML = '';
            data.forEach(product => {
                productList.innerHTML += `
                    <div class="col-6 col-md-3 mb-4">
                        <div class="card h-100 product-card">
                            <img src="${product.image}" class="card-img-top product-img" alt="${product.name}">
                            <div class="card-body text-center">
                                <h5 class="card-title">${product.name}</h5>
                                <p class="card-text text-danger fw-bold">${product.price.toLocaleString()} VND</p>
                                <button onclick="addToCart(${product.id})" class="btn btn-primary btn-sm">Thêm vào giỏ hàng</button>
                            </div>
                        </div>
                    </div>
                `;
            });
        })
        .catch(error => console.error('Lỗi khi tải danh sách sản phẩm:', error));
}

// ===================== ADMIN =====================
async function loadProductsAdmin() {
    try {
        const res = await fetch(`${API_URL}/products`);
        const products = await res.json();

        const tbody = document.getElementById("product-table-body");
        if (!tbody) return;

        tbody.innerHTML = "";

        products.forEach(product => {
            const row = `
                <tr>
                    <td>${product.id}</td>
                    <td>${product.name}</td>
                    <td>${product.price.toLocaleString()} VND</td>
                    <td><img src="${product.image}" width="60"></td>
                    <td>
                        <button class="btn btn-warning btn-sm" onclick="editProduct(${product.id}, '${product.name}', ${product.price}, '${product.image}')">Sửa</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.id})">Xóa</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } catch (err) {
        console.error("Lỗi load sản phẩm:", err);
    }
}

const addProductForm = document.getElementById("add-product-form");
if (addProductForm) {
    addProductForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("product-name").value;
        const price = document.getElementById("product-price").value;
        const image = document.getElementById("product-image").value;

        try {
            const res = await fetch(`${API_URL}/products/add`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, price, image })
            });

            const data = await res.json();
            alert(data.message);
            loadProductsAdmin();
            e.target.reset();
        } catch (err) {
            console.error("Lỗi thêm sản phẩm:", err);
        }
    });
}

async function deleteProduct(id) {
    if (confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
        try {
            const res = await fetch(`${API_URL}/products/delete/${id}`, { method: "DELETE" });
            const data = await res.json();
            alert(data.message);
            loadProductsAdmin();
        } catch (err) {
            console.error("Lỗi xóa sản phẩm:", err);
        }
    }
}

async function editProduct(id, oldName, oldPrice, oldImage) {
    const name = prompt("Nhập tên mới:", oldName);
    const price = prompt("Nhập giá mới:", oldPrice);
    const image = prompt("Nhập link ảnh mới:", oldImage);

    if (!name || !price || !image) return;

    try {
        const res = await fetch(`${API_URL}/products/update`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, name, price, image })
        });

        const data = await res.json();
        alert(data.message);
        loadProductsAdmin();
    } catch (err) {
        console.error("Lỗi cập nhật sản phẩm:", err);
    }
}

// ===================== ADD TO CART =====================
async function addToCart(productId) {
    const userId = localStorage.getItem("userId");
    if (!userId) {
        alert("Bạn cần đăng nhập trước khi thêm vào giỏ!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart/add`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: parseInt(userId),
                productId: productId,
                quantity: 1
            })
        });

        if (response.ok) {
            alert("Đã thêm sản phẩm vào giỏ hàng!");
            loadCartCount();
        } else {
            const err = await response.json();
            alert("Lỗi: " + err.message);
        }
    } catch (error) {
        console.error("Lỗi khi thêm giỏ hàng:", error);
        alert("Không thể kết nối server!");
    }
}

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', function() {
    updateAuthButtons();
    loadCartCount();

    if (document.getElementById('product-table-body')) {
        loadProductsAdmin(); // admin
    }
    if (document.getElementById('product-list')) {
        loadProductsForIndex(); // index
    }
    if (document.getElementById('cart-container')) {
        loadCart(); // cart
    }
});
