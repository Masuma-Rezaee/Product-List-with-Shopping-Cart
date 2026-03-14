const productsContainer = document.getElementById("products");
const cartItemsContainer = document.querySelector(".cart-items");
const cartCount = document.querySelector("#cart-count");
const confirmBtn = document.querySelector(".confirm-btn");
const totalPrice = document.getElementById("total-price");

const cart = [];

///////////////////////////////////////////////////////////////////////

async function fetchData(file) {
  try {
    const response = await fetch(file);
    if (!response.ok) {
      throw new Error(`Failed to fetch data!${response.status}`);
    }
    const data = await response.json();
    console.log(data);
    displayProducts(data);
  } catch (error) {
    console.log(`There is an error fetching data`, error);
  }
}
fetchData("data.json");
function displayProducts(products) {
  productsContainer.innerHTML = "";
  products.forEach((product) => {
    const productDiv = document.createElement("div");
    productDiv.classList.add("product");
    productDiv.innerHTML = `
	  <img src="${product.image.thumbnail}" alt="${product.name}" />
      <div class="product-info">
        <p class="category">${product.category}</p>
        <h3 class="name">${product.name}</h3>
        <p class="price">$${product.price.toFixed(2)}</p>
      </div>
      <button class="add-to-cart">Add to Cart</button>

		`;
    productsContainer.appendChild(productDiv);
    const addToCartBtn = productDiv.querySelector(".add-to-cart");
    addToCartBtn.addEventListener("click", () => {
      // Only add to cart if not already there
      const existedProduct = cart.find((item) => item.name === product.name);
      if (!existedProduct) {
        addToCart(product);
        addToCartBtn.innerHTML = `
      <span class="increase"><img src="assets/images/icon-increment-quantity.svg"></span>
      <span class="quantity">1</span>
      <span class="decrease"><img src="assets/images/icon-decrement-quantity.svg"></span>
    `;
        addToCartBtn.classList.add("quantity-btn");
      } else {
        // If already in cart, just set the button quantity
        addToCartBtn.innerHTML = `
      <span class="increase"><img src="assets/images/icon-increment-quantity.svg"></span>
      <span class="quantity">${existedProduct.quantity}</span>
      <span class="decrease"><img src="assets/images/icon-decrement-quantity.svg"></span>
    `;
        addToCartBtn.classList.add("quantity-btn");
      }

      const increaseBtn = addToCartBtn.querySelector(".increase");
      const decreaseBtn = addToCartBtn.querySelector(".decrease");
      const quantityBtn = addToCartBtn.querySelector(".quantity");

      increaseBtn.addEventListener("click", (e) => {
        e.stopPropagation();

        const cartItem = cart.find((item) => item.name === product.name);
        cartItem.quantity++;
        quantityBtn.textContent = cartItem.quantity;
        renderCart();
      });

      // newDecreaseBtn.addEventListener("click", () => {
      //   const cartItem = cart.find(item => item.name === product.name);
      //   if (cartItem.quantity > 1) {
      //     cartItem.quantity -= 1;
      //     newQuantityBtn.textContent = cartItem.quantity;
      //   } else {
      //     const index = cart.findIndex(item => item.name === product.name);
      //     cart.splice(index, 1);
      //     addToCartBtn.innerHTML = "Add to Cart";
      //     addToCartBtn.classList.remove("quantity-btn");
      //   }
      //   renderCart();
      // });
      decreaseBtn.addEventListener("click", (e) => {
        e.stopPropagation();

        const cartIndex = cart.findIndex((item) => item.name === product.name);
        if (cartIndex === -1) return;

        const cartItem = cart[cartIndex];

        if (cartItem.quantity > 1) {
          cartItem.quantity -= 1;
          quantityBtn.textContent = cartItem.quantity;
        } else {
          cart.splice(cartIndex, 1);
          addToCartBtn.innerHTML = "Add to Cart";
          addToCartBtn.classList.remove("quantity-btn");
        }
        renderCart();
      });
    });
  });
}
/////////////////////////////////////////////////////////////////
//add to cart function
function addToCart(product) {
  const existedProduct = cart.find((item) => item.name === product.name);
  if (existedProduct) {
    existedProduct.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1,
    });
  }
  renderCart();
}
function renderCart() {
  cartItemsContainer.innerHTML = "";

  let orderTotal = 0;
  let totalItems = 0;

 
  cart.forEach((product) => {
    const itemDiv = document.createElement("div");
    itemDiv.classList.add("cart-item");
    itemDiv.innerHTML = `
    <p class="item-name">${product.name}</p>
    <div class="mincontainer">
     <p class="item-quantity">${product.quantity}x </p>
     <p class="item-price">$${product.price.toFixed(2)}</p>
     <p class="item-total">$${(product.price * product.quantity).toFixed(2)}</p>
     <button class="remove-item"><img src="assets/images/icon-remove-item.svg"></button>
    </div>
   
    `;

    cartItemsContainer.appendChild(itemDiv);
    orderTotal += product.price * product.quantity;
    totalItems += product.quantity;
    const removeBtn = itemDiv.querySelector(".remove-item");
    removeBtn.addEventListener("click", () => {
      const index = cart.findIndex((item) => item.name === product.name);
      if (index !== -1) {
        cart.splice(index, 1);
      }
      const allProducts = document.querySelectorAll(".product");
      allProducts.forEach((p) => {
        const name = p.querySelector(".name").textContent;
        if (name === product.name) {
          const btn = p.querySelector(".add-to-cart");
          btn.innerHTML = "Add to cart";
          btn.classList.remove("quantity-btn");
        }
      });

      renderCart();
    });
  });
  totalPrice.textContent = orderTotal.toFixed(2);
  cartCount.textContent = totalItems;
}
////////////////////////////////////////////////////////////////
//order confirmation
const orderedPopup = document.getElementById("order-confirmed-popup");
const orderedItems = document.querySelector(".order-items");
const popupTotal = document.querySelector("#popup-total");
const startNewOrderBtn = document.getElementById("start-new-order");
const overlayDiv = document.getElementById("overlay");

confirmBtn.addEventListener("click", (e) => {
  orderedPopup.classList.remove("hidden");
  overlayDiv.classList.remove("hidden");
  const body = document.body;
  body.classList.add("popup-open");
  orderedItems.innerHTML = "";
  let popupOrderTotal = 0;
  cart.forEach((item) => {
    const orderedDiv = document.createElement("div");
    orderedDiv.classList.add("order-div");
    orderedDiv.innerHTML = `
    <img src="${item.image.thumbnail}">
    <div class="order-info">
    <p>${item.name}</P>
    <p>${item.quantity}X $${item.price.toFixed(2)}</P>
    </div>
    <p class="order-price-item">$${(item.quantity * item.price).toFixed(2)}</p>
    `;
    popupOrderTotal += item.price * item.quantity;
    orderedItems.appendChild(orderedDiv);
    popupTotal.textContent = `$${popupOrderTotal.toFixed(2)}`;
  });
});
////////////////////////////////////////////////////////////////////////////
//starting new order
startNewOrderBtn.addEventListener("click", () => {
  orderedPopup.classList.add("hidden");
  overlayDiv.classList.add("hidden");
  cart.length = 0;
  orderedItems.innerHTML = "";
  popupTotal.textContent = "";

  const allProducts = document.querySelectorAll(".product");
  allProducts.forEach((product) => {
    const btn = product.querySelector(".add-to-cart");
    btn.innerHTML = "Add to Cart";
    btn.classList.remove("quantity-btn");
  });
  renderCart();
});
