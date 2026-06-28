let cart = [];

function initCart() {
  const savedCart = localStorage.getItem('sallys_cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
  updateCartUI();
  
  const cartBtn = document.getElementById('cartBtn');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartSidebar = document.getElementById('cartSidebar');
  const closeCartBtn = document.getElementById('closeCart');
  const checkoutBtn = document.getElementById('checkoutBtn');

  if (cartBtn) {
    cartBtn.addEventListener('click', () => {
      cartSidebar.classList.add('active');
      cartOverlay.classList.add('active');
    });
  }

  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', closeCartSidebar);
  }

  if (cartOverlay) {
    cartOverlay.addEventListener('click', closeCartSidebar);
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', handleCheckout);
  }
}

function closeCartSidebar() {
  document.getElementById('cartSidebar').classList.remove('active');
  document.getElementById('cartOverlay').classList.remove('active');
}

function addToCart(productId, silent = false) {
  fetch('data/products.json')
    .then(r => r.json())
    .then(data => {
      const localProducts = localStorage.getItem('sallys_products');
      let products = data.products;
      if (localProducts) {
        products = JSON.parse(localProducts);
      }
      
      const product = products.find(p => p.id === productId);
      if (!product || product.stock === 0) return;

      const existingItem = cart.find(item => item.id === productId);
      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          existingItem.quantity++;
        } else {
          showToast('No hay más stock disponible');
          return;
        }
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1
        });
      }

      saveCart();
      updateCartUI();
      
      if (!silent) {
        showToast(`"${product.name}" agregado al carrito`);
      }
    });
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

function updateQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  fetch('data/products.json')
    .then(r => r.json())
    .then(data => {
      const localProducts = localStorage.getItem('sallys_products');
      let products = data.products;
      if (localProducts) {
        products = JSON.parse(localProducts);
      }
      const product = products.find(p => p.id === productId);
      
      item.quantity += delta;
      if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
      }
      if (product && item.quantity > product.stock) {
        item.quantity = product.stock;
        showToast('Stock máximo alcanzado');
      }
      
      saveCart();
      updateCartUI();
    });
}

function saveCart() {
  localStorage.setItem('sallys_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const cartCount = document.getElementById('cartCount');
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');

  if (cartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
  }

  if (cartItems) {
    if (cart.length === 0) {
      cartItems.innerHTML = `
        <div class="empty-cart">
          <div class="empty-cart-icon">🛒</div>
          <p>Tu carrito está vacío</p>
        </div>
      `;
    } else {
      cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-image">
            <img src="${item.image}" alt="${item.name}">
          </div>
          <div class="cart-item-details">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
            <div class="cart-item-controls">
              <button onclick="updateQuantity(${item.id}, -1)">−</button>
              <span>${item.quantity}</span>
              <button onclick="updateQuantity(${item.id}, 1)">+</button>
              <button class="remove-item" onclick="removeFromCart(${item.id})">Eliminar</button>
            </div>
          </div>
        </div>
      `).join('');
    }
  }

  if (cartTotal) {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `$${total.toFixed(2)}`;
  }
}

function handleCheckout() {
  if (cart.length === 0) {
    showToast('Tu carrito está vacío');
    return;
  }

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const message = cart.map(item => 
    `• ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`
  ).join('\n');

  alert(`¡Gracias por tu compra!\n\nResumen del pedido:\n${message}\n\nTotal: $${total.toFixed(2)}\n\nEn una versión futura, esto se conectará con un sistema de pagos real.`);
  
  cart = [];
  saveCart();
  updateCartUI();
  closeCartSidebar();
  showToast('¡Compra realizada con éxito!');
}

document.addEventListener('DOMContentLoaded', initCart);
