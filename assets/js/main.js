/* ============================================
   Datos de productos (mock)
============================================ */
const PRODUCTS = [
  {
    id: 1,
    name: "Botines Florales Bohemios",
    price: 24990,
    img: "assets/img/producto1.png",
    short: "Botines Florales Bohemios",
    desc: "Botines de cuero bordados con diseños florales, perfectos para un look boho chic con un toque campestre."
  },
  {
    id: 2,
    name: "Set de Joyería Étnica Turquesa",
    price: 69990,
    img: "assets/img/producto2.png",
    short: "Set de Joyería Étnica Turquesa",
    desc: "Un conjunto de collares, pulseras y anillos con detalles de turquesa y plata, ideales para complementar cualquier atuendo bohemio."
  },
  {
    id: 3,
    name: "Bolso Macramé con Detalles Turquesa",
    price: 19990,
    img: "assets/img/producto3.png",
    short: "Bolso Macramé con Detalles Turquesa",
    desc: "Un hermoso bolso hecho a mano con macramé y adornos de turquesa, el accesorio perfecto para un estilo libre y natural."
  },
  {
    id: 4,
    name: "Atrapasueños de Plumas y Macramé",
    price: 14990,
    img: "assets/img/producto4.png",
    short: "Atrapasueños de Plumas y Macramé",
    desc: "Un delicado atrapasueños con plumas y detalles de macramé, ideal para añadir un toque místico y bohemio a tu hogar."
  }
];

/* ============================================
   Utilidades
============================================ */
const formatCLP = (n) =>
  n.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

/* ============================================
   Carrito / LocalStorage
============================================ */
const CART_KEY = "verdevivo_cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function setCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

/* Contador del navbar */
function updateCartCount() {
  const countEl = document.getElementById("cartCount");
  if (!countEl) return;
  const cart = getCart();
  const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
  countEl.textContent = totalQty;
}

/* Agregar al carrito */
function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find((i) => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }
  setCart(cart);
  renderCart();
}

/* Remover */
function removeFromCart(productId) {
  const cart = getCart().filter((i) => i.id !== productId);
  setCart(cart);
  renderCart();
}

/* Vaciar */
function clearCart() {
  setCart([]);
  renderCart();
}

/* ============================================
   Render productos en index.html
============================================ */
function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  grid.innerHTML = PRODUCTS.map((p) => {
    const productUrl = `producto.html?id=${encodeURIComponent(p.id)}`;
    return `
      <div class="col-12 col-sm-6 col-lg-3">
        <div class="card h-100 shadow-sm">
          <img src="${p.img}" class="card-img-top" alt="${p.name}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${p.name}</h5>
            <p class="card-text">${p.short}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <span class="price">${formatCLP(p.price)}</span>
              <div class="d-flex gap-2">
                <a href="${productUrl}" class="btn btn-outline-secondary btn-sm">Ver</a>
                <button class="btn btn-success btn-sm" data-action="buy" data-id="${p.id}">Comprar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  // Delegación botón Comprar
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action='buy']");
    if (btn) {
      const id = Number(btn.dataset.id);
      addToCart(id);
    }
  });
}

/* ============================================
   Render carrito (offcanvas)
============================================ */
function renderCart() {
  const listEl = document.getElementById("cartList");
  const totalEl = document.getElementById("cartTotal");
  if (!listEl || !totalEl) return;

  const cart = getCart();
  if (cart.length === 0) {
    listEl.innerHTML = `<li class="list-group-item text-center text-muted">Tu carrito está vacío</li>`;
    totalEl.textContent = formatCLP(0);
    return;
  }

  listEl.innerHTML = cart.map((i) => `
    <li class="list-group-item">
      <div class="item-info">
        <strong>${i.name}</strong>
        <div class="small text-muted">Cant: ${i.qty} · ${formatCLP(i.price)}</div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button class="btn btn-outline-secondary btn-sm" data-action="dec" data-id="${i.id}">-</button>
        <button class="btn btn-outline-secondary btn-sm" data-action="inc" data-id="${i.id}">+</button>
        <button class="btn btn-outline-danger btn-sm" data-action="remove" data-id="${i.id}">Eliminar</button>
      </div>
    </li>
  `).join("");

  const total = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  totalEl.textContent = formatCLP(total);

  // Delegación de eventos
  listEl.onclick = (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    const cart = getCart();
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    if (action === "inc") item.qty += 1;
    if (action === "dec") item.qty = Math.max(1, item.qty - 1);
    if (action === "remove") {
      setCart(cart.filter((i) => i.id !== id));
      renderCart();
      return;
    }

    setCart(cart);
    renderCart();
  };
}

/* ============================================
   Botón vaciar carrito
============================================ */
function attachClearCart() {
  const btn = document.getElementById("clearCart");
  if (btn) btn.addEventListener("click", clearCart);
}

/* ============================================
   Página producto.html
============================================ */
function renderProductDetail() {
  const container = document.getElementById("detalleProducto");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    container.innerHTML = `
      <div class="alert alert-warning">Producto no encontrado.</div>
      <a href="index.html" class="btn btn-outline-secondary">Volver</a>
    `;
    return;
  }

  container.innerHTML = `
    <a href="index.html" class="btn btn-outline-secondary mb-4">← Volver</a>

    <div class="row g-4">
      <div class="col-12 col-md-6">
        <img src="${product.img}" class="img-fluid rounded shadow-sm">
      </div>

      <div class="col-12 col-md-6">
        <h1>${product.name}</h1>
        <h3 class="price fw-bold">${formatCLP(product.price)}</h3>
        <p>${product.desc}</p>

        <button class="btn btn-success mt-3" id="buyDetail">Añadir al carrito</button>
      </div>
    </div>
  `;

  document.getElementById("buyDetail").addEventListener("click", () => {
    addToCart(product.id);
    alert("Producto añadido al carrito");
  });
}

/* ============================================
   Inicialización
============================================ */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  attachClearCart();
  renderProductDetail();
  updateCartCount();
});
