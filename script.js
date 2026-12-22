
/* =====================================
   RESTRO PRO - RESTAURANT MANAGEMENT
===================================== */

// 1. SAMPLE FOOD MENU

const sampleMenu = [
    {id: 1, name: "Veg Burger", category: "Starter", price: 120, description: "Fresh vegetable burger", emoji: "🍔"},
    {id: 2, name: "Margherita Pizza", category: "Pizza", price: 250, description: "Classic cheese pizza", emoji: "🍕"},
    {id: 3, name: "White Sauce Pasta", category: "Main Course", price: 220, description: "Creamy Italian pasta", emoji: "🍝"},
    {id: 4, name: "French Fries", category: "Starter", price: 100, description: "Crispy golden fries", emoji: "🍟"},
    {id: 5, name: "Cold Coffee", category: "Beverage", price: 90, description: "Chilled creamy coffee", emoji: "☕"},
    {id: 6, name: "Chocolate Cake", category: "Dessert", price: 150, description: "Rich chocolate dessert", emoji: "🍰"},
    {id: 7, name: "Paneer Pizza", category: "Pizza", price: 280, description: "Delicious paneer topping", emoji: "🍕"},
    {id: 8, name: "Veg Biryani", category: "Main Course", price: 180, description: "Aromatic vegetable biryani", emoji: "🍚"}
];

// 2. SAMPLE ORDERS

const sampleOrders = [
    {id: 1001, customer: "Rahul Sharma", phone: "9876543210", items: [{name: "Veg Burger", qty: 2, price: 120}], total: 252, status: "Completed", table: "Table 1"},
    {id: 1002, customer: "Priya Patel", phone: "9876543211", items: [{name: "Margherita Pizza", qty: 1, price: 250}], total: 262.5, status: "Preparing", table: "Table 2"},
    {id: 1003, customer: "Amit Verma", phone: "9876543212", items: [{name: "Cold Coffee", qty: 2, price: 90}], total: 189, status: "Pending", table: "Takeaway"},
    {id: 1004, customer: "Sneha Gupta", phone: "9876543213", items: [{name: "Veg Biryani", qty: 2, price: 180}], total: 378, status: "Completed", table: "Table 4"}
];

// 3. INITIAL DATA

function loadData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

let menu = loadData("restroMenu", sampleMenu);
let orders = loadData("restroOrders", sampleOrders);
let customers = loadData("restroCustomers", []);
let tableStatuses = loadData("restroTables", {});

const TABLE_COUNT = 12;

let cart = [];

const tableNames = Array.from(
    {length: TABLE_COUNT},
    (_, index) => `Table ${index + 1}`
);


// 4. SAVE DATA

function saveData() {
    localStorage.setItem("restroMenu", JSON.stringify(menu));
    localStorage.setItem("restroOrders", JSON.stringify(orders));
    localStorage.setItem("restroCustomers", JSON.stringify(customers));
    localStorage.setItem("restroTables", JSON.stringify(tableStatuses));
}


// 5. HELPER FUNCTIONS

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function money(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function initials(name) {
    return name.trim().split(/\s+/)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("");
}


// 6. DATE

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });


// 7. NAVIGATION

function showPage(name) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    const page = document.getElementById(name + "Page");

    if (!page) return;

    page.classList.add("active-page");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === name);
    });

    const titles = {
        dashboard: "Dashboard Overview",
        menu: "Food Menu Management",
        orders: "Order Management",
        tables: "Table Management",
        customers: "Customer Management",
        billing: "Billing & Checkout"
    };

    document.getElementById("pageTitle").textContent = titles[name];

    document.getElementById("breadcrumb").textContent =
        name.charAt(0).toUpperCase() + name.slice(1);

    if (name === "tables") renderTables();
    if (name === "customers") renderCustomers();
    if (name === "orders") renderOrders();
    if (name === "billing") {
        populateBillOptions();
        renderCart();
    }
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});


// 8. DASHBOARD

function renderDashboard() {

    const completedRevenue = orders
        .filter(order => order.status === "Completed")
        .reduce((sum, order) => sum + Number(order.total), 0);

    document.getElementById("totalRevenue").textContent =
        money(completedRevenue);

    document.getElementById("totalOrders").textContent =
        orders.length;

    document.getElementById("totalMenu").textContent =
        menu.length;

    document.getElementById("totalCustomers").textContent =
        customers.length;

    renderOrderSummary();
    renderRecentOrders();
}

function renderOrderSummary() {

    const container = document.getElementById("orderSummary");

    const statuses = [
        {name: "Pending", color: "#ed9942"},
        {name: "Preparing", color: "#4361ee"},
        {name: "Completed", color: "#16a779"}
    ];

    container.innerHTML = "";

    statuses.forEach(item => {

        const count = orders.filter(
            order => order.status === item.name
        ).length;

        container.innerHTML += `
            <div class="summary-item">
                <span>
                    <span class="summary-dot"
                        style="background:${item.color}">
                    </span>
                    ${item.name}
                </span>
                <strong>${count}</strong>
            </div>
        `;
    });
}


// 9. RECENT ORDERS

function renderRecentOrders() {

    const tbody = document.getElementById("recentOrders");

    tbody.innerHTML = "";

    const recent = [...orders].reverse().slice(0, 5);

    if (!recent.length) {
        tbody.innerHTML = `
            <tr><td colspan="5" class="empty-state">
                No orders available.
            </td></tr>`;
        return;
    }

    recent.forEach(order => {

        tbody.innerHTML += `
            <tr>
                <td>#ORD-${order.id}</td>
                <td>${escapeHTML(order.customer)}</td>
                <td>${order.items.length} Items</td>
                <td>${money(order.total)}</td>
                <td>
                    <span class="status ${order.status.toLowerCase()}">
                        ${escapeHTML(order.status)}
                    </span>
                </td>
            </tr>
        `;
    });
}


// 10. MENU DISPLAY

function renderMenu() {

    const container = document.getElementById("menuGrid");

    const search = document.getElementById("menuSearch")
        .value.toLowerCase().trim();

    const category = document.getElementById("menuCategory").value;

    const filtered = menu.filter(item => {

        const matchesSearch =
            item.name.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || item.category === category;

        return matchesSearch && matchesCategory;
    });

    container.innerHTML = "";

    if (!filtered.length) {
        container.innerHTML = `
            <div class="empty-state">No food items found.</div>
        `;
        return;
    }

    filtered.forEach(item => {

        const card = document.createElement("div");

        card.className = "food-card";

        card.innerHTML = `
            <div class="food-image">
                ${escapeHTML(item.emoji || "🍽️")}
            </div>

            <div class="food-details">
                <h3>${escapeHTML(item.name)}</h3>
                <p>${escapeHTML(item.description || item.category)}</p>

                <div class="food-bottom">
                    <span class="food-price">${money(item.price)}</span>

                    <div class="food-actions">
                        <button class="action-btn"
                            onclick="editFood(${item.id})">
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button class="action-btn delete"
                            onclick="deleteFood(${item.id})">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.appendChild(card);
    });
}


// 11. MENU SEARCH

document.getElementById("menuSearch")
    .addEventListener("input", renderMenu);

document.getElementById("menuCategory")
    .addEventListener("change", renderMenu);


// 12. OPEN MENU MODAL

function openMenuModal() {

    document.getElementById("menuForm").reset();

    document.getElementById("foodEditId").value = "";

    document.getElementById("menuModalTitle").textContent =
        "Add Food Item";

    document.getElementById("foodSaveButton").textContent =
        "Save Food";

    document.getElementById("menuModal").classList.add("show");
}

function closeMenuModal() {
    document.getElementById("menuModal").classList.remove("show");
}


// 13. ADD OR UPDATE FOOD

document.getElementById("menuForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const id = document.getElementById("foodEditId").value;

        const name = document.getElementById("foodName")
            .value.trim();

        const category = document.getElementById("foodCategory").value;

        const price = Number(document.getElementById("foodPrice").value);

        const description = document.getElementById("foodDescription")
            .value.trim();

        if (!name || !category || price <= 0 || !Number.isFinite(price)) {
            showToast("Please enter valid food details!");
            return;
        }

        if (id) {

            const item = menu.find(food => food.id === Number(id));

            if (item) {
                Object.assign(item, {
                    name, category, price, description
                });
            }

            showToast("Food item updated!");

        } else {

            menu.push({
                id: Date.now(),
                name,
                category,
                price,
                description,
                emoji: "🍽️"
            });

            showToast("Food item added successfully!");
        }

        saveData();
        refreshAll();
        closeMenuModal();
    });


// 14. EDIT FOOD

function editFood(id) {

    const item = menu.find(food => food.id === id);

    if (!item) return;

    document.getElementById("foodEditId").value = item.id;
    document.getElementById("foodName").value = item.name;
    document.getElementById("foodCategory").value = item.category;
    document.getElementById("foodPrice").value = item.price;
    document.getElementById("foodDescription").value = item.description;

    document.getElementById("menuModalTitle").textContent =
        "Edit Food Item";

    document.getElementById("foodSaveButton").textContent =
        "Update Food";

    document.getElementById("menuModal").classList.add("show");
}


// 15. DELETE FOOD

function deleteFood(id) {

    const item = menu.find(food => food.id === id);

    if (!item) return;

    if (!confirm(`Delete ${item.name}?`)) return;

    menu = menu.filter(food => food.id !== id);

    saveData();
    refreshAll();

    showToast("Food item deleted!");
}


// 16. ORDER MANAGEMENT

function renderOrders() {

    const tbody = document.getElementById("orderTable");

    const search = document.getElementById("orderSearch")
        .value.toLowerCase().trim();

    const status = document.getElementById("orderFilter").value;

    const filtered = orders.filter(order => {

        const matchesSearch =
            String(order.id).includes(search) ||
            order.customer.toLowerCase().includes(search);

        const matchesStatus =
            status === "All" || order.status === status;

        return matchesSearch && matchesStatus;
    });

    tbody.innerHTML = "";

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr><td colspan="6" class="empty-state">
                No orders found.
            </td></tr>
        `;
        return;
    }

    filtered.forEach(order => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>#ORD-${order.id}</td>

            <td>${escapeHTML(order.customer)}</td>

            <td>${order.items.map(item =>
                `${escapeHTML(item.name)} × ${item.qty}`
            ).join(", ")}</td>

            <td>${money(order.total)}</td>

            <td>
                <span class="status ${order.status.toLowerCase()}">
                    ${escapeHTML(order.status)}
                </span>
            </td>

            <td>
                <select class="attendance-select"
                    onchange="updateOrderStatus(${order.id}, this.value)">
                    <option ${order.status === "Pending" ? "selected" : ""}>Pending</option>
                    <option ${order.status === "Preparing" ? "selected" : ""}>Preparing</option>
                    <option ${order.status === "Completed" ? "selected" : ""}>Completed</option>
                </select>
            </td>
        `;

        tbody.appendChild(row);
    });
}

document.getElementById("orderSearch")
    .addEventListener("input", renderOrders);

document.getElementById("orderFilter")
    .addEventListener("change", renderOrders);


function updateOrderStatus(id, status) {

    const order = orders.find(item => item.id === id);

    if (!order) return;

    order.status = status;

    saveData();
    refreshAll();

    showToast("Order status updated!");
}


// 17. TABLE MANAGEMENT

function getTableStatus(table) {
    return tableStatuses[table] || "Available";
}

function renderTables() {

    const container = document.getElementById("tableGrid");

    container.innerHTML = "";

    let available = 0;
    let occupied = 0;
    let reserved = 0;

    tableNames.forEach(table => {

        const status = getTableStatus(table);

        if (status === "Available") available++;
        if (status === "Occupied") occupied++;
        if (status === "Reserved") reserved++;

        const card = document.createElement("div");

        card.className = "restaurant-table";

        card.innerHTML = `
            <i class="fa-solid fa-chair"></i>
            <h3>${table}</h3>

            <span class="status ${status.toLowerCase()}">
                ${status}
            </span>

            <select onchange="updateTableStatus('${table}', this.value)">
                <option ${status === "Available" ? "selected" : ""}>Available</option>
                <option ${status === "Occupied" ? "selected" : ""}>Occupied</option>
                <option ${status === "Reserved" ? "selected" : ""}>Reserved</option>
            </select>
        `;

        container.appendChild(card);
    });

    document.getElementById("allTables").textContent = TABLE_COUNT;
    document.getElementById("availableTables").textContent = available;
    document.getElementById("occupiedTables").textContent = occupied;
    document.getElementById("reservedTables").textContent = reserved;
}


function updateTableStatus(table, status) {

    tableStatuses[table] = status;

    saveData();
    renderTables();

    showToast(`${table} is now ${status}!`);
}


// 18. CUSTOMERS

function renderCustomers() {

    const tbody = document.getElementById("customerTable");

    const search = document.getElementById("customerSearch")
        .value.toLowerCase().trim();

    const filtered = customers.filter(customer =>
        customer.name.toLowerCase().includes(search) ||
        customer.phone.includes(search)
    );

    tbody.innerHTML = "";

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr><td colspan="4" class="empty-state">
                No customers found.
            </td></tr>
        `;
        return;
    }

    filtered.forEach(customer => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <div class="employee-info">
                    <div class="employee-avatar">
                        ${escapeHTML(initials(customer.name))}
                    </div>
                    <h4>${escapeHTML(customer.name)}</h4>
                </div>
            </td>

            <td>${escapeHTML(customer.phone)}</td>

            <td>${customer.orders}</td>

            <td>${money(customer.spent)}</td>
        `;

        tbody.appendChild(row);
    });
}

document.getElementById("customerSearch")
    .addEventListener("input", renderCustomers);


// 19. BILLING OPTIONS

function populateBillOptions() {

    const foodSelect = document.getElementById("billFood");

    foodSelect.innerHTML = "";

    menu.forEach(item => {

        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = `${item.name} - ${money(item.price)}`;

        foodSelect.appendChild(option);
    });

    if (!menu.length) {
        foodSelect.innerHTML = `<option value="">No food available</option>`;
    }

    const tableSelect = document.getElementById("billTable");

    tableSelect.innerHTML = `<option value="Takeaway">Takeaway</option>`;

    tableNames.forEach(table => {

        const option = document.createElement("option");

        option.value = table;
        option.textContent = `${table} (${getTableStatus(table)})`;
        option.disabled = getTableStatus(table) !== "Available";

        tableSelect.appendChild(option);
    });
}


// 20. ADD ITEMS TO CART

function addToCart() {

    const id = Number(document.getElementById("billFood").value);

    const quantity = Number(
        document.getElementById("billQuantity").value
    );

    const food = menu.find(item => item.id === id);

    if (!food || !Number.isInteger(quantity) || quantity < 1) {
        showToast("Please select a valid food and quantity!");
        return;
    }

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.qty += quantity;
    } else {
        cart.push({
            id: food.id,
            name: food.name,
            price: food.price,
            qty: quantity
        });
    }

    document.getElementById("billQuantity").value = 1;

    renderCart();

    showToast("Food added to order!");
}


// 21. CART DISPLAY

function renderCart() {

    const container = document.getElementById("cartItems");

    container.innerHTML = "";

    if (!cart.length) {
        container.innerHTML = `
            <p class="empty-state">No items added yet.</p>
        `;
    }

    cart.forEach(item => {

        container.innerHTML += `
            <div class="cart-item">
                <div>
                    <strong>${escapeHTML(item.name)}</strong>
                    <p>${item.qty} × ${money(item.price)}</p>
                </div>

                <strong>${money(item.price * item.qty)}</strong>

                <button class="remove-cart"
                    onclick="removeCartItem(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    });

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.qty, 0
    );

    const tax = subtotal * 0.05;

    document.getElementById("billSubtotal").textContent =
        money(subtotal);

    document.getElementById("billTax").textContent =
        money(tax);

    document.getElementById("billTotal").textContent =
        money(subtotal + tax);
}


// 22. REMOVE CART ITEM

function removeCartItem(id) {

    cart = cart.filter(item => item.id !== id);

    renderCart();

    showToast("Item removed from cart!");
}


// 23. PLACE ORDER

function placeOrder() {

    const name = document.getElementById("billCustomer")
        .value.trim();

    const phone = document.getElementById("billPhone")
        .value.trim();

    const table = document.getElementById("billTable").value;

    if (!name) {
        showToast("Please enter customer name!");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showToast("Enter a valid 10-digit phone number!");
        return;
    }

    if (!cart.length) {
        showToast("Please add food items first!");
        return;
    }

    if (table !== "Takeaway" && getTableStatus(table) !== "Available") {
        showToast("Selected table is not available!");
        populateBillOptions();
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.qty, 0
    );

    const total = Number((subtotal * 1.05).toFixed(2));

    const newOrder = {
        id: Date.now(),
        customer: name,
        phone,
        items: cart.map(item => ({...item})),
        total,
        status: "Pending",
        table
    };

    orders.push(newOrder);

    if (table !== "Takeaway") {
        tableStatuses[table] = "Occupied";
    }

    let customer = customers.find(
        item => item.phone === phone
    );

    if (customer) {
        customer.orders++;
        customer.spent += total;
        customer.name = name;
    } else {
        customers.push({
            name,
            phone,
            orders: 1,
            spent: total
        });
    }

    cart = [];

    document.getElementById("billCustomer").value = "";
    document.getElementById("billPhone").value = "";

    saveData();
    refreshAll();
    renderCart();
    populateBillOptions();

    showToast("Order placed successfully!");

}


// 24. MODAL OUTSIDE CLICK

document.getElementById("menuModal")
    .addEventListener("click", event => {

        if (event.target.id === "menuModal") {
            closeMenuModal();
        }
    });


// 25. TOAST MESSAGE

let toastTimer;

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// 26. REFRESH ALL DATA

function refreshAll() {

    renderDashboard();
    renderMenu();
    renderOrders();
    renderTables();
    renderCustomers();
    populateBillOptions();
}


// 27. START WEBSITE

refreshAll();

console.log("RestroPro Restaurant Management System Loaded!");
