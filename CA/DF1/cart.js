function renderCart() {
  const cart = getCart();
  const listEl = document.getElementById('cart-items');

  if (cart.length === 0) {
    listEl.innerHTML = `
      <div style="text-align:center;padding:36px 0;color:#64748b;">
        <p style="margin-bottom:14px;">Your shopping cart is currently empty.</p>
        <a href="/" class="btn btn-primary">Browse Products</a>
      </div>`;
    document.getElementById('summary-subtotal').textContent = '₹0';
    document.getElementById('summary-shipping').textContent = '₹0';
    document.getElementById('summary-total').textContent = '₹0';
    return;
  }

  listEl.innerHTML = cart
    .map(
      (item, idx) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div style="flex:1;">
        <div style="font-weight:700;">${item.name}</div>
        <div style="color:#64748b;font-size:0.9rem;">${formatINR(item.price)} each</div>
      </div>
      <div class="qty-box">
        <button class="qty-btn" onclick="changeQty(${idx}, -1)">-</button>
        <span style="min-width:24px;text-align:center;font-weight:700;">${item.quantity}</span>
        <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
      </div>
      <div style="min-width:85px;text-align:right;font-weight:700;">${formatINR(item.price * item.quantity)}</div>
      <button class="btn btn-danger" style="padding:6px 10px;" onclick="removeItem(${idx})">✕</button>
    </div>`
    )
    .join('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 2500 ? 0 : 99;
  const total = subtotal + shipping;

  document.getElementById('summary-subtotal').textContent = formatINR(subtotal);
  document.getElementById('summary-shipping').textContent = shipping === 0 ? 'FREE' : formatINR(shipping);
  document.getElementById('summary-total').textContent = formatINR(total);
}

window.changeQty = function (index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].quantity += delta;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  } else if (cart[index].quantity > cart[index].stock) {
    cart[index].quantity = cart[index].stock;
    showToast('Maximum available stock reached');
  }
  saveCart(cart);
  renderCart();
};

window.removeItem = function (index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
};

document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  if (user) {
    document.getElementById('fullName').value = user.name;
  }
  renderCart();

  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const alertBox = document.getElementById('checkout-alert');
    alertBox.innerHTML = '';

    const cart = getCart();
    if (cart.length === 0) {
      alertBox.innerHTML = '<div class="alert alert-error">Add at least one item before placing an order.</div>';
      return;
    }

    if (!getToken()) {
      alertBox.innerHTML = '<div class="alert alert-info">Please <a href="/auth.html" style="text-decoration:underline;">log in or register</a> to complete your order.</div>';
      return;
    }

    try {
      const payload = {
        items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
        fullName: document.getElementById('fullName').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        postalCode: document.getElementById('postalCode').value,
        paymentMethod: document.getElementById('paymentMethod').value
      };

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      saveCart([]);
      renderCart();
      alertBox.innerHTML = `
        <div class="alert alert-success">
          Order #${res.orderId} confirmed! Total paid: ${formatINR(res.total)}.
          <a href="/orders.html" style="text-decoration:underline;margin-left:8px;">View Order History &rarr;</a>
        </div>`;
      e.target.reset();
    } catch (err) {
      alertBox.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  });
});
