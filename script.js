
/* CONSTANTS & CONFIGURATION */
const TAX_RATE = 0.16;
const DEFAULT_DISCOUNT = 0.10;
const CART_KEY = 'wxst_indies_cart';
const REGISTRATION_KEY = 'RegistrationData';
const ALL_PRODUCTS_KEY = 'AllProducts';
const ALL_INVOICES_KEY = 'AllInvoices';
const CURRENT_USER_KEY = 'CurrentUser';
const MAX_LOGIN_ATTEMPTS = 3;
const LOGIN_ATTEMPTS_KEY = 'LoginAttempts';

/* QUESTION 1: USER AUTHENTICATION - REGISTRATION */

function validateTRN(trn) {
  const trnRegex = /^\d{3}-\d{3}-\d{3}$/;
  return trnRegex.test(trn);
}

function calculateAge(dob) {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

function isTRNUnique(trn) {
  const users = getRegistrationData();
  return !users.some(user => user.trn === trn);
}

function getRegistrationData() {
  try {
    const data = localStorage.getItem(REGISTRATION_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error reading registration data:', e);
    return [];
  }
}

function saveRegistrationData(data) {
  localStorage.setItem(REGISTRATION_KEY, JSON.stringify(data));
}

function registerUser(userData) {
  if (!userData.firstName || !userData.lastName || !userData.dob || 
      !userData.gender || !userData.phone || !userData.email || 
      !userData.trn || !userData.password) {
    return { success: false, message: 'All fields are required.' };
  }

  if (userData.password.length < 8) {
    return { success: false, message: 'Password must be at least 8 characters long.' };
  }

  const age = calculateAge(userData.dob);
  if (age < 18) {
    return { success: false, message: 'You must be at least 18 years old to register.' };
  }

  if (!validateTRN(userData.trn)) {
    return { success: false, message: 'TRN must be in format 000-000-000.' };
  }

  if (!isTRNUnique(userData.trn)) {
    return { success: false, message: 'This TRN is already registered.' };
  }

  const user = {
    firstName: userData.firstName,
    lastName: userData.lastName,
    dob: userData.dob,
    gender: userData.gender,
    phone: userData.phone,
    email: userData.email,
    trn: userData.trn,
    password: userData.password,
    dateOfRegistration: new Date().toISOString(),
    cart: {},
    invoices: []
  };

  const users = getRegistrationData();
  users.push(user);
  saveRegistrationData(users);

  return { success: true, message: 'Registration successful!' };
}

/* QUESTION 2: USER AUTHENTICATION - LOGIN */

function getLoginAttempts() {
  return parseInt(localStorage.getItem(LOGIN_ATTEMPTS_KEY) || '0', 10);
}

function setLoginAttempts(attempts) {
  localStorage.setItem(LOGIN_ATTEMPTS_KEY, attempts.toString());
}

function loginUser(trn, password) {
  const attempts = getLoginAttempts();
  
  if (attempts >= MAX_LOGIN_ATTEMPTS) {
    return { 
      success: false, 
      locked: true, 
      message: 'Account locked. Too many failed login attempts.' 
    };
  }

  const users = getRegistrationData();
  const user = users.find(u => u.trn === trn && u.password === password);

  if (user) {
    setLoginAttempts(0);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return { success: true, message: 'Login successful!', user };
  } else {
    const newAttempts = attempts + 1;
    setLoginAttempts(newAttempts);
    const remaining = MAX_LOGIN_ATTEMPTS - newAttempts;
    
    if (remaining > 0) {
      return { 
        success: false, 
        message: `Invalid TRN or password. ${remaining} attempt(s) remaining.` 
      };
    } else {
      return { 
        success: false, 
        locked: true, 
        message: 'Account locked due to too many failed attempts.' 
      };
    }
  }
}

function getCurrentUser() {
  try {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
}

function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

function resetPassword(trn, newPassword) {
  if (newPassword.length < 8) {
    return { success: false, message: 'Password must be at least 8 characters long.' };
  }

  const users = getRegistrationData();
  const userIndex = users.findIndex(u => u.trn === trn);

  if (userIndex === -1) {
    return { success: false, message: 'TRN not found.' };
  }

  users[userIndex].password = newPassword;
  saveRegistrationData(users);

  return { success: true, message: 'Password reset successfully!' };
}

/* QUESTION 3: PRODUCT CATALOGUE */

function getAllProducts() {
  try {
    const products = localStorage.getItem(ALL_PRODUCTS_KEY);
    return products ? JSON.parse(products) : getDefaultProducts();
  } catch (e) {
    return getDefaultProducts();
  }
}

function getDefaultProducts() {
  return [
    {
      id: 'tee1',
      name: 'Greatness Tee',
      price: 3800.00,
      description: 'Embrace our Jamaican culture with this bold statement piece.',
      image: './Assets/TSHIRT1.png'
    },
    {
      id: 'tee2',
      name: 'ROBBA Tee',
      price: 5500.00,
      description: 'Who gon catch me? Street style meets island vibes.',
      image: './Assets/TSHIRT2.png'
    },
    {
      id: 'tee3',
      name: 'TOTB Tee',
      price: 2000.00,
      description: 'Think Outside The Box - Be different, it\'s not hard.',
      image: './Assets/TSHIRT3.png'
    },
    {
      id: 'tee4',
      name: 'Grind Tee',
      price: 4000.00,
      description: 'Better get that money - Hustle hard, shine harder.',
      image: './Assets/TSHIRT4.png'
    }
  ];
}

function saveProducts(products) {
  localStorage.setItem(ALL_PRODUCTS_KEY, JSON.stringify(products));
}

function renderProducts(products = [], targetId = 'productsGrid') {
  const container = document.getElementById(targetId);
  if (!container) return;
  
  container.innerHTML = '';

  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const imgSrc = p.image || p.img || 'https://via.placeholder.com/120x120?text=No+Image';
    const desc = p.description || p.desc || '';
    
    card.innerHTML = `
      <img src="${imgSrc}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/120x120?text=No+Image'"/>
      <div style="flex:1;">
        <h3 style="margin:0 0 .4rem 0;">${p.name}</h3>
        <p style="margin:0 0 .5rem 0;">${desc}</p>
        <p style="margin:0 0 .6rem 0;"><strong>JMD ${formatJMD(p.price)}</strong></p>

        <div style="display:flex; gap:.5rem; align-items:center; flex-wrap:wrap;">
          <label for="qty_${p.id}" style="font-size:.9rem;">Qty:</label>
          <input id="qty_${p.id}" type="number" min="1" value="1" 
                 style="width:70px; padding:.3rem; border-radius:6px; border:1px solid #ddd;" />
          <button class="btn btn--primary" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  container.addEventListener('click', function (e) {
    const target = e.target;
    if (target.matches('button[data-add]')) {
      const pid = target.getAttribute('data-add');
      const qtyEl = document.getElementById(`qty_${pid}`);
      const qty = Math.max(1, parseInt(qtyEl.value, 10) || 1);

      const product = products.find(p => p.id === pid);
      if (product) {
        addToCart(product, qty);
        alert(`${qty} x ${product.name} added to cart!`);
      }
    }
  });
}

/* QUESTION 4: SHOPPING CART */

function getCartItems() {
  try {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : [];
  } catch (e) {
    console.error('Error reading cart:', e);
    return [];
  }
}

function setCartItems(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function addToCart(product, qty = 1) {
  const items = getCartItems();
  const existingIndex = items.findIndex(i => i.id === product.id);

  const imgSrc = product.image || product.img || 'https://via.placeholder.com/120x120?text=No+Image';

  if (existingIndex > -1) {
    items[existingIndex].qty += qty;
  } else {
    items.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: imgSrc,
      qty: qty
    });
  }

  setCartItems(items);
}

function updateItemQuantity(id, qty) {
  const items = getCartItems();
  const index = items.findIndex(i => i.id === id);
  
  if (index > -1) {
    items[index].qty = Math.max(1, qty);
    setCartItems(items);
  }
}

function removeItemFromCart(id) {
  const items = getCartItems().filter(i => i.id !== id);
  setCartItems(items);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
}

function calculateCartTotals(discount = DEFAULT_DISCOUNT) {
  const items = getCartItems();
  
  let subtotal = 0;
  items.forEach(item => {
    subtotal += item.price * item.qty;
  });

  const discountAmount = subtotal * discount;
  const afterDiscount = subtotal - discountAmount;
  const taxAmount = afterDiscount * TAX_RATE;
  const total = afterDiscount + taxAmount;

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: discount,
    discountAmount: Number(discountAmount.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    total: Number(total.toFixed(2))
  };
}

function renderCartPage(itemsContainerId = 'cartContents', summaryContainerId = 'cartSummary') {
  const container = document.getElementById(itemsContainerId);
  const summary = document.getElementById(summaryContainerId);
  
  if (!container || !summary) return;

  const items = getCartItems();
  container.innerHTML = '';

  if (items.length === 0) {
    container.innerHTML = '<p style="text-align:center; padding:2rem;">Your cart is empty.</p>';
    summary.innerHTML = '';
    return;
  }

  items.forEach(item => {
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <div style="display:flex; gap:1rem; align-items:center;">
        <img src="${item.image}" alt="${item.name}" 
             style="width:70px; height:70px; object-fit:cover; border-radius:6px;" 
             onerror="this.src='https://via.placeholder.com/70x70?text=No+Img'">
        <div>
          <div><strong>${item.name}</strong></div>
          <div>JMD ${formatJMD(item.price)}</div>
        </div>
      </div>

      <div style="display:flex; gap:.75rem; align-items:center; flex-wrap:wrap;">
        <label style="font-size:0.9rem;">Qty:</label>
        <input type="number" min="1" value="${item.qty}" data-qty="${item.id}" 
               style="width:70px; padding:.35rem; border-radius:6px; border:1px solid #ddd;">
        <div>Subtotal: JMD <span data-sub="${item.id}">${formatJMD(item.price * item.qty)}</span></div>
        <button class="btn" data-remove="${item.id}">Remove</button>
      </div>
    `;
    container.appendChild(row);
  });

  const totals = calculateCartTotals();
  summary.innerHTML = `
    <div class="cart-summary">
      <h3 style="margin-top:0;">Cart Summary</h3>
      <div style="margin:0.5rem 0;">Subtotal: JMD ${formatJMD(totals.subtotal)}</div>
      <div style="margin:0.5rem 0;">Discount (${(totals.discount * 100).toFixed(0)}%): JMD ${formatJMD(totals.discountAmount)}</div>
      <div style="margin:0.5rem 0;">GCT Tax (${(TAX_RATE * 100).toFixed(0)}%): JMD ${formatJMD(totals.taxAmount)}</div>
      <hr style="margin:1rem 0;">
      <div style="font-size:1.2rem;"><strong>Total: JMD ${formatJMD(totals.total)}</strong></div>
    </div>
  `;

  container.querySelectorAll('input[data-qty]').forEach(input => {
    input.addEventListener('change', function () {
      const id = this.getAttribute('data-qty');
      const newQty = Math.max(1, parseInt(this.value, 10) || 1);
      updateItemQuantity(id, newQty);
      renderCartPage(itemsContainerId, summaryContainerId);
    });
  });

  container.querySelectorAll('button[data-remove]').forEach(btn => {
    btn.addEventListener('click', function () {
      const id = this.getAttribute('data-remove');
      if (confirm('Remove this item from cart?')) {
        removeItemFromCart(id);
        renderCartPage(itemsContainerId, summaryContainerId);
      }
    });
  });
}

/* QUESTION 5: CHECKOUT PAGE */

function renderCheckoutSummary(targetId = 'checkoutSummary') {
  const el = document.getElementById(targetId);
  if (!el) return;

  const items = getCartItems();
  const totals = calculateCartTotals();

  let html = '<div class="cart-summary"><h3>Order Summary</h3>';
  
  if (items.length === 0) {
    html += '<p>No items in cart.</p>';
  } else {
    items.forEach(item => {
      html += `
        <div style="display:flex; justify-content:space-between; margin:0.5rem 0;">
          <span>${item.name} x ${item.qty}</span>
          <span>JMD ${formatJMD(item.price * item.qty)}</span>
        </div>
      `;
    });
    
    html += `
      <hr style="margin:1rem 0;">
      <div style="margin:0.5rem 0;">Subtotal: JMD ${formatJMD(totals.subtotal)}</div>
      <div style="margin:0.5rem 0;">Discount: JMD ${formatJMD(totals.discountAmount)}</div>
      <div style="margin:0.5rem 0;">GCT Tax: JMD ${formatJMD(totals.taxAmount)}</div>
      <hr style="margin:1rem 0;">
      <div style="font-size:1.2rem;"><strong>Total: JMD ${formatJMD(totals.total)}</strong></div>
    `;
  }
  
  html += '</div>';
  el.innerHTML = html;
}

/* QUESTION 6: INVOICE GENERATION */

function generateInvoiceNumber() {
  return 'INV-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
}

function generateInvoice(shippingInfo) {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, message: 'No user logged in.' };
  }

  const items = getCartItems();
  if (items.length === 0) {
    return { success: false, message: 'Cart is empty.' };
  }

  const totals = calculateCartTotals();
  
  const invoice = {
    invoiceNumber: generateInvoiceNumber(),
    companyName: 'Wxst Indie$ - Jamaican Custom Tees',
    date: new Date().toISOString(),
    customerTRN: user.trn,
    customerName: `${user.firstName} ${user.lastName}`,
    shippingInfo: {
      name: shippingInfo.name,
      address: shippingInfo.address,
      amountPaid: shippingInfo.amountPaid
    },
    items: items.map(item => ({
      name: item.name,
      quantity: item.qty,
      price: item.price,
      subtotal: item.price * item.qty
    })),
    subtotal: totals.subtotal,
    discount: totals.discountAmount,
    tax: totals.taxAmount,
    total: totals.total
  };

  const allInvoices = getAllInvoices();
  allInvoices.push(invoice);
  saveAllInvoices(allInvoices);

  const users = getRegistrationData();
  const userIndex = users.findIndex(u => u.trn === user.trn);
  if (userIndex > -1) {
    users[userIndex].invoices.push(invoice);
    saveRegistrationData(users);
  }

  return { success: true, invoice };
}

function getAllInvoices() {
  try {
    const invoices = localStorage.getItem(ALL_INVOICES_KEY);
    return invoices ? JSON.parse(invoices) : [];
  } catch (e) {
    return [];
  }
}

function saveAllInvoices(invoices) {
  localStorage.setItem(ALL_INVOICES_KEY, JSON.stringify(invoices));
}

/* QUESTION 7: ShowUserFrequency() */

function ShowUserFrequency() {
  const users = getRegistrationData();
  
  const genderCounts = {
    Male: 0,
    Female: 0,
    Other: 0
  };

  const ageGroups = {
    '18-25': 0,
    '26-35': 0,
    '36-50': 0,
    '50+': 0
  };

  users.forEach(user => {
    if (user.gender in genderCounts) {
      genderCounts[user.gender]++;
    } else {
      genderCounts.Other++;
    }

    const age = calculateAge(user.dob);
    if (age >= 18 && age <= 25) {
      ageGroups['18-25']++;
    } else if (age >= 26 && age <= 35) {
      ageGroups['26-35']++;
    } else if (age >= 36 && age <= 50) {
      ageGroups['36-50']++;
    } else if (age > 50) {
      ageGroups['50+']++;
    }
  });

  const genderStatsEl = document.getElementById('genderStats');
  const genderChartEl = document.getElementById('genderChart');
  
  if (genderStatsEl && genderChartEl) {
    let genderHTML = '<div style="margin:1rem 0;"><strong>Gender Distribution:</strong></div>';
    Object.keys(genderCounts).forEach(gender => {
      genderHTML += `<div>${gender}: ${genderCounts[gender]} users</div>`;
    });
    genderStatsEl.innerHTML = genderHTML;

    const maxGender = Math.max(...Object.values(genderCounts), 1);
    let chartHTML = '<div style="margin:1rem 0;">';
    Object.keys(genderCounts).forEach(gender => {
      const percentage = (genderCounts[gender] / maxGender) * 100;
      chartHTML += `
        <div style="margin:0.5rem 0;">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span style="width:80px;">${gender}:</span>
            <div style="background:#6d0a16; height:25px; width:${percentage}%; min-width:2px; border-radius:4px;"></div>
            <span>${genderCounts[gender]}</span>
          </div>
        </div>
      `;
    });
    chartHTML += '</div>';
    genderChartEl.innerHTML = chartHTML;
  }

  const ageStatsEl = document.getElementById('ageStats');
  const ageChartEl = document.getElementById('ageChart');
  
  if (ageStatsEl && ageChartEl) {
    let ageHTML = '<div style="margin:1rem 0;"><strong>Age Group Distribution:</strong></div>';
    Object.keys(ageGroups).forEach(group => {
      ageHTML += `<div>${group}: ${ageGroups[group]} users</div>`;
    });
    ageStatsEl.innerHTML = ageHTML;

    const maxAge = Math.max(...Object.values(ageGroups), 1);
    let chartHTML = '<div style="margin:1rem 0;">';
    Object.keys(ageGroups).forEach(group => {
      const percentage = (ageGroups[group] / maxAge) * 100;
      chartHTML += `
        <div style="margin:0.5rem 0;">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span style="width:80px;">${group}:</span>
            <div style="background:#6d0a16; height:25px; width:${percentage}%; min-width:2px; border-radius:4px;"></div>
            <span>${ageGroups[group]}</span>
          </div>
        </div>
      `;
    });
    chartHTML += '</div>';
    ageChartEl.innerHTML = chartHTML;
  }
}

/* QUESTION 8: ShowInvoices() */

function ShowInvoices() {
  const allInvoices = getAllInvoices();
  console.log('=== ALL INVOICES ===');
  console.log(allInvoices);
  return allInvoices;
}

function searchInvoicesByTRN(trn) {
  const allInvoices = getAllInvoices();
  const results = allInvoices.filter(inv => inv.customerTRN === trn);
  console.log(`=== INVOICES FOR TRN: ${trn} ===`);
  console.log(results);
  return results;
}

/* QUESTION 9: GetUserInvoices() */

function GetUserInvoices(trn) {
  const users = getRegistrationData();
  const user = users.find(u => u.trn === trn);
  
  if (!user) {
    console.log(`No user found with TRN: ${trn}`);
    return [];
  }

  console.log(`=== INVOICES FOR USER: ${user.firstName} ${user.lastName} (${trn}) ===`);
  console.log(user.invoices);
  return user.invoices;
}

/* UTILITY FUNCTIONS */

function formatJMD(n) {
  const num = Number(n) || 0;
  return num.toFixed(2);
}

(function insertYear() {
  const yearEls = ['year', 'year2', 'year3', 'year4'];
  const y = new Date().getFullYear();
  yearEls.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = y;
  });
})();

(function initializeProducts() {
  const existing = localStorage.getItem(ALL_PRODUCTS_KEY);
  if (!existing) {
    saveProducts(getDefaultProducts());
  }
})();

/* EXPORT FUNCTIONS TO WINDOW OBJECT */
window.formatJMD = formatJMD;
window.calculateAge = calculateAge;
window.validateTRN = validateTRN;
window.registerUser = registerUser;
window.loginUser = loginUser;
window.getCurrentUser = getCurrentUser;
window.logoutUser = logoutUser;
window.resetPassword = resetPassword;
window.getRegistrationData = getRegistrationData;
window.getAllProducts = getAllProducts;
window.renderProducts = renderProducts;
window.getCartItems = getCartItems;
window.addToCart = addToCart;
window.updateItemQuantity = updateItemQuantity;
window.removeItemFromCart = removeItemFromCart;
window.clearCart = clearCart;
window.calculateCartTotals = calculateCartTotals;
window.renderCartPage = renderCartPage;
window.renderCheckoutSummary = renderCheckoutSummary;
window.generateInvoice = generateInvoice;
window.getAllInvoices = getAllInvoices;
window.ShowUserFrequency = ShowUserFrequency;
window.ShowInvoices = ShowInvoices;
window.searchInvoicesByTRN = searchInvoicesByTRN;
window.GetUserInvoices = GetUserInvoices;