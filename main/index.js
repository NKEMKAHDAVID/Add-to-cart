// Step 1: Fetch the JSON file containing product data
fetch('products.json')
  .then(response => response.json()) // Convert response to JSON
  .then(products => {
    renderProducts(products); // Render products on the page
  })
  .catch(error => console.error('Error loading products:', error));

// Step 2: Cart object to store items
const cart = {}; // Format: { id: { name, price, quantity } }

// Step 3: Render products into the HTML
function renderProducts(products) {
  const grid = document.getElementById('main-grid'); // Get the container for product cards

  products.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';

    card.innerHTML = `
      <div class="image-container">
        <img src="${product.image.desktop}" alt="${product.name}" />
        <div style="width: 100%; display: flex; justify-content: center;">
          <button class="add-to-cart">
            <img class="icon" src="images/icon-add-to-cart.svg" alt="Add to Cart" />
            Add to Cart
          </button>
        </div>
      </div>
      <div class="product-info">
        <p class="one">${product.category}</p>
        <p class="two">${product.name}</p>
        <p class="three">$${product.price.toFixed(2)}</p>
      </div>
    `;

    grid.appendChild(card);

    const addButton = card.querySelector(".add-to-cart");
    addButton.addEventListener("click", () => {
      showQuantitySelector(addButton, product.id, product.name, product.price);
    });
  });
}

// Step 4: Replace "Add to Cart" button with quantity controls
function showQuantitySelector(button, id, name, price) {
  let quantity = 1;

  // Create quantity selector
  const selector = document.createElement("div");
  selector.className = "quantity-selector";
  selector.style.cssText = `
    display: flex;
    gap: 19px;
    align-items: center;
    justify-content: center;
    background-color: hsl(14, 86%, 42%);
    border-radius: 15px;
    padding: 2px 8px;
    height: fit-content;
    width: 70%;
    position: absolute;
    bottom: -7%;
    left: 50%;
    transform: translateX(-50%);
  `;

  const minus = document.createElement("button");
  minus.className = "minus";
  minus.textContent = "−";
  minus.style.cssText = `
    color: hsl(14, 86%, 42%);
    height: 14px;
    width: 14px;
    border: 1px solid white;
    border-radius: 15px;
    display: flex;
    justify-content: center;
    align-items: center;
  `;

  const quantityText = document.createElement("span");
  quantityText.className = "quantity";
  quantityText.textContent = quantity;
  quantityText.style.cssText = `font-size: 0.7rem; color: white;`;

  const plus = document.createElement("button");
  plus.className = "plus";
  plus.textContent = "+";
  plus.style.cssText = `
    color: hsl(14, 86%, 42%);
    height: 14px;
    width: 14px;
    border: 1px solid white;
    border-radius: 15px;
    display: flex;
    justify-content: center;
    align-items: center;
  `;

  selector.appendChild(minus);
  selector.appendChild(quantityText);
  selector.appendChild(plus);

  button.replaceWith(selector);

    cart[id] = { name, price, quantity };

  updateCartSummary();


  // Handle plus
  plus.addEventListener("click", () => {
    quantity++;
    quantityText.textContent = quantity;
    cart[id].quantity = quantity;
    updateCartSummary();
  });

  // Handle minus
  minus.addEventListener("click", () => {
    quantity--;
    if (quantity >= 1) {
      quantityText.textContent = quantity;
      cart[id].quantity = quantity;
      updateCartSummary();
    } else {
      delete cart[id];
      updateCartSummary();

      const newButton = document.createElement("button");
      newButton.className = "add-to-cart";
      newButton.innerHTML = `
        <img class="icon" src="images/icon-add-to-cart.svg" alt="Add to Cart" />
        Add to Cart
      `;
      selector.replaceWith(newButton);
      newButton.addEventListener("click", () => {
        showQuantitySelector(newButton, id, name, price);
        updateCartSummary();
      });
    }
  });
}

// Step 5: Update the cart summary in the <aside>
function updateCartSummary() {
  const cartContainer = document.querySelector(".cart");
  const cartHeader = document.getElementById("cart-header");

  let itemCount = 0;
  let subtotal = 0;
  let cartHTML = "";

for (const id in cart) {
    const item = cart[id];
    const itemTotal = item.price * item.quantity;

    itemCount += item.quantity;
    subtotal += itemTotal;

    cartHTML += `
      <div class="cart-item">
        <p><strong>${item.name}</strong></p>
        <p>${item.quantity} × $${item.price.toFixed(2)} = $${itemTotal.toFixed(2)}</p>
      </div>
    `;
  }

  const delivery = 5.00;
  const tax = subtotal * 0.10;
  const total = subtotal + delivery + tax;

  cartHeader.textContent = `Your Cart (${itemCount})`;

  if (itemCount === 0) {
    cartContainer.innerHTML = `
      <img src="images/illustration-empty-cart.svg" alt="Cart">
      <p>Your added items will appear here</p>
    `;
    return;
  }

  cartContainer.innerHTML = `
    ${cartHTML}
    <hr>
    <p>Subtotal: $${subtotal.toFixed(2)}</p>
    <hr>
    <p><strong>Order Total: $${total.toFixed(2)}</strong></p>
    <button class="confirm-order">Confirm Order</button>
  `;

  const confirmOrder = cartContainer.querySelector(".confirm-order");
  confirmOrder.addEventListener("click", () => {
    const confirm = document.createElement("div");
    confirm.className = "confirm";
    confirm.innerHTML = `
      <div class="confirm-overlay">
      <div class="confirm-box">
        <img src="images/icon-order-confirmed.svg" alt="order-confirmed">
        <p class="confirm-one">Order Confirmed</p>
        <p class= "confirm-two">We hope you enjoy your food</p>
        
            ${cartHTML}
          <div class="cart-bottom">
              <p class="subtotal">Subtotal: $${subtotal.toFixed(2)}</p>
            <p class="total"><strong>Order Total: $${total.toFixed(2)}</strong></p>
          <button class="confirm-btn">Start New Order</button>
          </div>
      </div>
    </div>

    `;
    document.body.appendChild(confirm);
     confirm.querySelector(".confirm-btn").addEventListener("click", () => {
    confirm.remove();
    location.reload();
     
    
  });
  });
}
