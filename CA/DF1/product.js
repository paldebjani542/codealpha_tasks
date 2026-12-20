document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const container = document.getElementById('product-detail');

  if (!id) {
    container.innerHTML = '<div class="alert alert-error" style="margin-top:20px;">No product specified.</div>';
    return;
  }

  try {
    const { product, related } = await apiRequest(`/products/${id}`);
    const discount = Math.round(((product.original_price - product.price) / product.original_price) * 100);
    const specs = product.specs.split('|').map((s) => `<span class="spec-chip">${s.trim()}</span>`).join('');

    container.innerHTML = `
      <div class="detail-grid">
        <div>
          <img class="detail-img" src="${product.image}" alt="${product.name}" />
        </div>
        <div>
          <div class="cat-tag">${product.category}</div>
          <h1 style="font-size:1.9rem;margin-bottom:8px;">${product.name}</h1>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
            <span style="color:#d97706;font-weight:700;">★ ${product.rating} / 5.0</span>
            <span style="color:${product.stock > 0 ? '#16a34a' : '#dc2626'};font-weight:600;">
              ${product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
            </span>
          </div>
          <div class="price-row">
            <span class="price" style="font-size:1.8rem;">${formatINR(product.price)}</span>
            <span class="old-price">${formatINR(product.original_price)}</span>
            <span style="background:#dcfce7;color:#15803d;padding:3px 10px;border-radius:999px;font-size:0.82rem;font-weight:700;">Save ${discount}%</span>
          </div>
          <p style="color:#475569;margin-bottom:18px;">${product.description}</p>
          <div style="font-weight:700;font-size:0.9rem;">Key Highlights</div>
          <div class="spec-list">${specs}</div>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
            <div class="qty-box">
              <button class="qty-btn" id="qty-minus">-</button>
              <input type="number" id="qty-input" value="1" min="1" max="${product.stock}" style="width:68px;text-align:center;" />
              <button class="qty-btn" id="qty-plus">+</button>
            </div>
            <button class="btn btn-primary" id="add-detail-btn" style="flex:1;padding:12px 20px;" ${product.stock < 1 ? 'disabled' : ''}>
              Add to Cart
            </button>
            <a href="/cart.html" class="btn btn-outline" style="padding:12px 20px;">Go to Cart</a>
          </div>
        </div>
      </div>
    `;

    const qtyInput = document.getElementById('qty-input');
    document.getElementById('qty-minus').addEventListener('click', () => {
      qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    });
    document.getElementById('qty-plus').addEventListener('click', () => {
      qtyInput.value = Math.min(product.stock, Number(qtyInput.value) + 1);
    });
    document.getElementById('add-detail-btn').addEventListener('click', () => {
      addToCart(product, Math.max(1, parseInt(qtyInput.value, 10) || 1));
    });

    const relatedGrid = document.getElementById('related-grid');
    relatedGrid.innerHTML = related
      .map(
        (r) => `
      <article class="card">
        <a href="/product.html?id=${r.id}"><img class="card-img" src="${r.image}" alt="${r.name}" /></a>
        <div class="card-body">
          <div class="cat-tag">${r.category}</div>
          <a href="/product.html?id=${r.id}" class="card-title">${r.name}</a>
          <div class="price-row">
            <span class="price">${formatINR(r.price)}</span>
            <span class="rating">★ ${r.rating}</span>
          </div>
          <a href="/product.html?id=${r.id}" class="btn btn-outline">View Product</a>
        </div>
      </article>`
      )
      .join('');
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error" style="margin-top:20px;">${err.message}</div>`;
  }
});
