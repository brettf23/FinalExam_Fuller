// The script is loaded with defer, so the HTML elements already exist.
document.documentElement.classList.add("js-ready");

function byId(id) {
  return document.getElementById(id);
}

class MenuItem {
  constructor(name, category, description, price, image, alt) {
    this.name = name;
    this.category = category;
    this.description = description;
    this.price = price;
    this.image = image;
    this.alt = alt;
  }

  matches(search) {
    return (this.name + " " + this.category + " " + this.description)
      .toLowerCase().includes(search);
  }
}

const menuItems = [
  new MenuItem("Honey Cinnamon Latte", "Espresso",
    "Espresso and steamed milk finished with honey and cinnamon.",
    5.50, "images/latte-art.svg", "Illustration of a latte in a ceramic cup"),
  new MenuItem("Classic Cold Brew", "Cold coffee",
    "Slow-steeped coffee served over ice with a smooth finish.",
    4.50, "images/cold-brew.svg", "Illustration of iced cold brew in a tall glass"),
  new MenuItem("Butter Croissant", "Bakery",
    "A flaky, golden pastry baked fresh each morning.",
    3.75, "images/croissant.svg", "Illustration of a butter croissant on a plate")
];

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD"
});

// Theme preference is the only information saved in local storage.
const themeBtn = byId("themeBtn");
function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeBtn.textContent = dark ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", String(dark));
}
try {
  applyTheme(localStorage.getItem("northlineTheme") === "dark");
} catch (error) {
  applyTheme(false);
}
themeBtn.addEventListener("click", function () {
  const dark = !document.body.classList.contains("dark");
  applyTheme(dark);
  try {
    localStorage.setItem("northlineTheme", dark ? "dark" : "light");
  } catch (error) {
    // The theme still works if browser storage is unavailable.
  }
});

const menuToggle = byId("menuToggle");
const siteNav = byId("siteNav");
function closeMenu() {
  siteNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}
menuToggle.addEventListener("click", function () {
  const open = siteNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
siteNav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", closeMenu);
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
    closeMenu();
    menuToggle.focus();
  }
});

function welcomeVisitor() {
  const name = byId("visitorName").value.trim();
  const message = byId("welcomeMessage");
  message.textContent = name
    ? "Welcome, " + name + "! Thanks for visiting Northline."
    : "Please enter your name first.";
}
byId("welcomeBtn").addEventListener("click", welcomeVisitor);
byId("visitorName").addEventListener("keydown", function (event) {
  if (event.key === "Enter") welcomeVisitor();
});

const quantities = menuItems.map(function () { return 0; });
function renderCart() {
  const list = byId("cartItems");
  list.replaceChildren();
  let total = 0;
  let count = 0;
  menuItems.forEach(function (item, index) {
    const quantity = quantities[index];
    if (quantity === 0) return;
    count += quantity;
    total += item.price * quantity;
    const row = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = item.name + " × " + quantity + " · " + dollars.format(item.price * quantity);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "button secondary";
    remove.textContent = "Remove one";
    remove.setAttribute("aria-label", "Remove one " + item.name);
    remove.addEventListener("click", function () {
      quantities[index] = Math.max(0, quantities[index] - 1);
      renderCart();
      byId("clearCart").focus();
    });
    row.append(text, remove);
    list.append(row);
  });
  byId("cartTotal").textContent = count + " item(s) · Estimated total: " + dollars.format(total);
  byId("clearCart").disabled = count === 0;
}

function renderMenu() {
  const search = byId("menuSearch").value.trim().toLowerCase();
  const grid = byId("productGrid");
  grid.replaceChildren();
  let matches = 0;
  menuItems.forEach(function (item, index) {
    if (!item.matches(search)) return;
    matches += 1;
    const card = document.createElement("article");
    card.className = "product-card";
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.alt;
    image.width = 640;
    image.height = 400;
    const content = document.createElement("div");
    content.className = "product-content";
    const category = document.createElement("p");
    category.className = "category";
    category.textContent = item.category;
    const title = document.createElement("h3");
    title.textContent = item.name;
    const description = document.createElement("p");
    description.textContent = item.description;
    const price = document.createElement("p");
    price.className = "price";
    price.textContent = dollars.format(item.price);
    const add = document.createElement("button");
    add.type = "button";
    add.className = "button";
    add.textContent = "Add to preview";
    add.setAttribute("aria-label", "Add " + item.name + " to order preview");
    add.addEventListener("click", function () {
      quantities[index] += 1;
      renderCart();
    });
    content.append(category, title, description, price, add);
    card.append(image, content);
    grid.append(card);
  });
  byId("searchStatus").textContent = matches
    ? matches + " menu item(s) shown."
    : "No matching menu items. Try another search.";
}
byId("menuSearch").addEventListener("input", renderMenu);
byId("clearCart").addEventListener("click", function () {
  quantities.fill(0);
  renderCart();
  byId("menuSearch").focus();
});
renderMenu();
renderCart();

let visits = 0;
function showVisits() {
  byId("visitCount").textContent = visits + (visits === 1 ? " visit" : " visits");
  byId("decrease").disabled = visits === 0;
}
byId("increase").addEventListener("click", function () { visits += 1; showVisits(); });
byId("decrease").addEventListener("click", function () { visits = Math.max(0, visits - 1); showVisits(); });
byId("resetCount").addEventListener("click", function () { visits = 0; showVisits(); });
showVisits();

let slide = 0;
function showSlide() {
  const item = menuItems[slide];
  byId("galleryImage").src = item.image;
  byId("galleryImage").alt = item.alt;
  byId("galleryCaption").textContent = (slide + 1) + " of " + menuItems.length + " · " + item.name;
}
byId("prevImage").addEventListener("click", function () {
  slide = (slide + menuItems.length - 1) % menuItems.length;
  showSlide();
});
byId("nextImage").addEventListener("click", function () {
  slide = (slide + 1) % menuItems.length;
  showSlide();
});

// Request weather for a fixed city location only when the visitor asks.
byId("weatherBtn").addEventListener("click", async function () {
  const button = byId("weatherBtn");
  const result = byId("weatherResult");
  button.disabled = true;
  result.classList.remove("error");
  result.textContent = "Loading Fort Wayne weather…";
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=41.0793&longitude=-85.1394&current=temperature_2m,weather_code&temperature_unit=fahrenheit",
      { signal: AbortSignal.timeout(12000) }
    );
    if (!response.ok) throw new Error("Weather request failed");
    const data = await response.json();
    if (!data.current || !Number.isFinite(data.current.temperature_2m)) throw new Error("Invalid weather data");
    result.textContent = "Current temperature: " + Math.round(data.current.temperature_2m) + "°F in Fort Wayne.";
  } catch (error) {
    result.textContent = "Weather is unavailable right now. Check your connection and try again.";
    result.classList.add("error");
  } finally {
    button.disabled = false;
  }
});

// Reject out-of-range random bytes to avoid modulo bias.
function randomCharacter(characters) {
  const limit = 256 - (256 % characters.length);
  const bytes = new Uint8Array(1);
  do { crypto.getRandomValues(bytes); } while (bytes[0] >= limit);
  return characters[bytes[0] % characters.length];
}
byId("generatePassword").addEventListener("click", function () {
  const length = Number(byId("passwordLength").value);
  const result = byId("passwordResult");
  if (!Number.isInteger(length) || length < 12 || length > 32) {
    result.textContent = "Choose a whole number between 12 and 32.";
    result.classList.add("error");
    return;
  }
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?";
  let password = "";
  for (let i = 0; i < length; i += 1) password += randomCharacter(characters);
  result.classList.remove("error");
  result.textContent = password;
});

byId("contactForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const name = byId("contactName").value.trim();
  const email = byId("contactEmail").value.trim();
  const message = byId("contactMessage").value.trim();
  const status = byId("contactStatus");
  status.classList.add("error");
  if (!name) {
    status.textContent = "Please enter your name.";
    byId("contactName").focus();
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.textContent = "Please enter a valid email address.";
    byId("contactEmail").focus();
  } else if (!message) {
    status.textContent = "Please enter a message.";
    byId("contactMessage").focus();
  } else {
    status.classList.remove("error");
    status.textContent = "Thank you! Your information has been validated. This demo does not send email.";
    event.target.reset();
  }
});

console.info("Northline Coffee Co. ready. Menu items:", menuItems.length);
