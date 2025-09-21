// PRODUCTOS
const products = [
    { id: 1, name: "Alimento Premium", price: 5000, img: "missing.jpg" }, // img rota
    { id: 2, name: "Collar bonito", price: "3,200" }, // precio con coma
    { id: 3, name: "Medicamento X", price: 1200 },
    { id: 4, name: "Producto misterioso" } // sin precio
  ];
  
  const cart = [];
  
  // Render productos
  function renderProducts() {
    const list = document.getElementById("product-list");
    list.innerHTML = "";
    products.forEach(p => {
      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
        <img src="${p.img || "no-image.png"}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p>$${p.price || "???"}</p>
        <button onclick="addToCart(${p.id})">Agregar</button>
      `;
      list.appendChild(card);
    });
  }
  renderProducts();
  
  // Carrito
  function renderCart() {
    const c = document.getElementById("cart");
    let total = 0;
    c.innerHTML = "<h3>Tu carrito</h3>";
    cart.forEach(item => {
      const product = products.find(p => p.id === item.id);
      const subtotal = (parseFloat(product.price) || 0) * item.qty;
      total += subtotal;
      c.innerHTML += `
        ${product.name} - ${item.qty}
        <button onclick="removeFromCart(${item.id})">x</button><br>
      `;
    });
    c.innerHTML += `<p>Total: $${total}</p>`;
    c.innerHTML += `<button>Finalizar compra</button>`;
  }
  
  function addToCart(id) {
    const found = cart.find(i => i.id === id);
    if (found) {
      found.qty++;
    } else {
      cart.push({ id, qty: 1 });
    }
    renderCart();
  }
  
  function removeFromCart(id) {
    const index = cart.findIndex(i => i.id === id);
    if (index > -1) {
      cart.splice(index, 1);
    }
    renderCart();
  }
  
  // LOGIN
  document.getElementById("btn-login").addEventListener("click", e => {
    e.preventDefault();
    alert("Bienvenido, aunque no validamos nada!");
  });
  
  // CONTACTO
  document.getElementById("contact-form").addEventListener("submit", e => {
    e.preventDefault();
    console.log("Formulario enviado (pero sin guardar en ningún lado)");
  });  
  