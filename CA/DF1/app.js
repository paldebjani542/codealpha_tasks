let currentCategory = 'All';
let currentSearch = '';
let currentSort = '';
let loadedProducts = [];

async function loadProducts() {
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '<p style="color:#64748b;">Loading products...</p>';
  try {
    const params = new URLSearchParams();
    if (currentCategory !== 'All') params.set('category', currentCategory);
    if (currentSearch) params.set('search', currentSearch);
    if (currentSort) params.set('sort', currentSort);

    const data = await apiRequest(`/products?${params.toString()}`);
    loadedProducts = data.products;

    if (loadedProducts.length === 0) {
      grid.innerHTML = '<p style="color:#64748b;grid-column:1/-1;text-align:center;padding:40px 0;">No products matched your filter.</p>';
      return;
    }

    grid.innerHTML = loadedProducts
      .map(
        (p) => `
      <article class="card">
        <a href="/product.html?id=${p.id}">
          <img class="card-img" src="${p.image}" alt="${p.name}" />
        </a>
        <div class="card-body">
          <div class="cat-tag">${p.category}</div>
          <a href="/product.html?id=${p.id}" class="card-title">${p.name}</a>
          <p class="card-desc">${p.short_desc}</p>
          <div class="price-row">
            <span class="price">${formatINR(p.price)}</span>
            <span class="old-price">${formatINR(p.original_price)}</span>
            <span class="rating">★ ${p.rating}</span>
          </div>
          <div class="btn-row">
            <a href="/product.html?id=${p.id}" class="btn btn-outline">Details</a>
            <button class="btn btn-primary" onclick="handleQuickAdd(${p.id})" ${p.stock < 1 ? 'disabled' : ''}>
              ${p.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </article>`
      )
      .join('');
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

window.handleQuickAdd = function (productId) {
  const product = loadedProducts.find((p) => p.id === productId);
  if (product) addToCart(product, 1);
};

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('#category-pills .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#category-pills .pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.cat;
      loadProducts();
    });
  });

  document.getElementById('search-input').addEventListener('input', (e) => {
    currentSearch = e.target.value;
    loadProducts();
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    currentSort = e.target.value;
    loadProducts();
  });

  loadProducts();
});
