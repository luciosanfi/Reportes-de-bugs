// app.js - Demo con bugs intencionales para practicar
// Nota: no se usan frameworks; todo vanilla JS

// Productos "fuertes" mezclados con datos faltantes
const PRODUCTS = [
    { id: 1, title: "Alimento Premium", price: "$5000", stock: 10 }, // price con $
    { id: 2, title: "Collar bonito", price: "3,200", stock: 5 }, // coma como separador
    { id: 3, title: "Medicamento X", price: 1200, stock: 20 },
    { id: 4, title: "Producto misterioso", price: null, stock: 0 } // falta precio
  ];
  
  // Intento de usar un spinner que nunca para (bug disruptivo)
  const spinner = setInterval(() => {
    if (Math.random() < 0.001) {
      console.log("Spinner would stop, but doesn't.");
    }
  }, 1000);
  
  // Estado del carrito
  let cart = []; // {productId, qty}
  
  // Helper: obtiene precio numérico - tiene bugs intencionales (coma, signo $)
  function parsePrice(raw) {
    // mala práctica: no manejo robusto
    if (!raw && raw !== 0) return NaN;
    let s = String(raw).trim();
    s = s.replace("$", ""); // elimina primer $
    s = s.replace(",", "."); // cambia coma a punto (pero si hay miles con coma arruina)
    return parseFloat(s);
  }
  
  // Render inicial
  function renderProducts() {
    const container = document.getElementById('products');
    // limpia solo children de tipo nodeElement (bug: no limpia todo si hay text nodes)
    Array.from(container.children).forEach(child => child.remove());
    PRODUCTS.forEach(p => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.dataset.id = p.id;
      card.innerHTML = `
        <img src="${p.id === 1 ? 'https://example.invalid/image-not-found.jpg' : 'assets/placeholder.png'}" alt="${p.title}">
        <h2 class="product-title">${p.title}</h2>
        <p class="price">${p.price === null ? '' : p.price}</p>
        <button class="add-to-cart" data-id="${p.id}">Agregar</button>
      `;
      container.appendChild(card);
    });
  }
  
  // Añade eventos (bug: algunos botones creados dinámicamente no reciben listener)
  function bindEvents() {
    // Delegación incompleta: agrega listener solo a botones que existan ahora
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        // bug intencional: no verificar NaN
        addToCart(id, 1);
      });
    });
  
    document.getElementById('open-cart').addEventListener('click', () => {
      document.getElementById('cart').classList.toggle('open');
    });
  
    document.getElementById('checkout').addEventListener('click', () => {
      // bug intencional: el checkout "vacía" el carrito pero no actualiza visualmente en algunos casos
      cart = [];
      // intenta limpiar localStorage con clave equivocada
      localStorage.removeItem('shopping_cart_wrong_key');
      renderCart();
      alert('Gracias por su compra!');
    });
  
    // Delegación para botones "remover" con un selector amplio - pero no usado correctamente
    document.getElementById('cart-items').addEventListener('click', function(e) {
      if (e.target.classList.contains('remove-item')) {
        const id = parseInt(e.target.dataset.productId);
        // bug: aquí se usa removeItem que borra todo el carrito por accidente
        removeItemFromCart(id);
      }
    });
  }
  
  // Lógica del carrito (bugs intencionales)
  function addToCart(productId, qty) {
    // producto puede no existir
    const prod = PRODUCTS.find(p => p.id === productId);
    if (!prod) {
      console.error('Producto no encontrado', productId);
      alert('Error: producto no encontrado.');
      return;
    }
    const entry = cart.find(c => c.productId === productId);
    if (entry) {
      entry.qty += qty; // no verifica stock
    } else {
      cart.push({ productId, qty });
    }
    // guarda con clave correcta pero otra parte lee otra clave (bug)
    localStorage.setItem('shop_cart', JSON.stringify(cart));
    renderCart();
  }
  
  // Bug disruptivo: esta función borra todo si encuentra un id impar (error intencional)
  function removeItemFromCart(productId) {
    if (productId % 2 === 1) {
      cart = []; // BUG intencional: borra todo el carrito si id impar
    } else {
      cart = cart.filter(c => c.productId !== productId);
    }
    renderCart();
  }
  
  function renderCart() {
    const node = document.getElementById('cart-items');
    node.innerHTML = '';
    // obtención desde localStorage con clave equivocada some times (inconsistent)
    const stored = localStorage.getItem('shop_cart');
    if (stored) {
      try {
        cart = JSON.parse(stored); // esto puede reescribir estado activo (bug)
      } catch (e) {
        console.error('Error parseando carrito', e);
      }
    }
    let total = 0;
    cart.forEach(item => {
      const prod = PRODUCTS.find(p => p.id === item.productId) || {};
      const price = parsePrice(prod.price);
      // bug: suma con string si price NaN => "0" + "500" => concatenación
      total = total + (price * item.qty);
      const line = document.createElement('div');
      line.className = 'cart-line';
      line.innerHTML = `<span>${prod.title || 'Desconocido'}</span> - <span>${item.qty}</span>
                        <button class="remove-item" data-product-id="${item.productId}">X</button>`;
      node.appendChild(line);
    });
  
    document.getElementById('cart-total').textContent = isNaN(total) ? '$0' : `$${total}`;
    document.getElementById('open-cart').textContent = `Carrito (${cart.length})`;
  }
  
  // Inicialización
  function init() {
    // renderiza productos estáticos que ya estaban en HTML (bug: doble render que patea algunos event listeners)
    renderProducts();
    bindEvents();
  
    // abrir modal rotativo (bug disruptivo: se abre al inicio y no tiene close)
    const modal = document.getElementById('broken-modal');
    if (Math.random() < 0.5) {
      modal.classList.remove('hidden');
    }
  
    // intenta recuperar carrito (pero claves inconsistentemente usadas)
    const saved = localStorage.getItem('shopping_cart');
    if (saved) {
      try {
        cart = JSON.parse(saved);
      } catch (e) { console.warn('no se pudo leer carrito'); }
    }
    renderCart();
  }
  
  // Arranca
  document.addEventListener('DOMContentLoaded', init);
  