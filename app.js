const categories = [
  { name: "Dasturlash", icon: "D", count: 12 },
  { name: "Dizayn", icon: "A", count: 9 },
  { name: "Marketing", icon: "M", count: 11 },
  { name: "Til kurslari", icon: "T", count: 8 },
  { name: "Biznes", icon: "B", count: 7 },
  { name: "Sun'iy intellekt", icon: "AI", count: 6 },
  { name: "Bugalteriya", icon: "H", count: 5 },
  { name: "Shaxsiy rivoj", icon: "R", count: 10 }
];

const sampleDeals = [
  { name: "Frontend dasturlash kursi", category: "Dasturlash", price: "Chegirma bilan", url: "" },
  { name: "UI/UX dizayn asoslari", category: "Dizayn", price: "Yangi taklif", url: "" },
  { name: "SMM strategiya kursi", category: "Marketing", price: "Arzon narxda", url: "" },
  { name: "Ingliz tili kursi", category: "Til kurslari", price: "Qulay to'lov", url: "" },
  { name: "0 dan biznes boshlash", category: "Biznes", price: "Chegirma taklifi", url: "" },
  { name: "AI vositalari master-klassi", category: "Sun'iy intellekt", price: "Bugungi narxda", url: "" }
];

const categoryGrid = document.querySelector("#categories");
const dealGrid = document.querySelector("#dealGrid");
const backdrop = document.querySelector("#backdrop");
const categorySelect = document.querySelector("#categorySelect");

function getSavedDeals() {
  try {
    return JSON.parse(localStorage.getItem("qulaytop_deals") || "[]");
  } catch {
    return [];
  }
}

function getDeals() {
  return [...getSavedDeals(), ...sampleDeals];
}

function renderCategories() {
  categoryGrid.innerHTML = categories.map((item) => `
    <button class="category" type="button" data-category="${item.name}">
      <span class="category-icon">${item.icon}</span>
      <strong>${item.name}</strong>
      <span>${item.count} taklif</span>
    </button>
  `).join("");

  categoryGrid.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => filterDeals(button.dataset.category));
  });
}

function renderDeals(items = getDeals()) {
  dealGrid.innerHTML = items.map((deal) => `
    <article class="deal-card">
      <div class="deal-card-top">
        <span class="deal-category">${deal.category}</span>
      </div>
      <h3>${escapeHtml(deal.name)}</h3>
      <p>Chekni tekshirib, taklif narxini tasdiqlang.</p>
      <div class="deal-footer">
        <strong>${escapeHtml(deal.price)}</strong>
        <button type="button" data-url="${escapeHtml(deal.url || "")}" data-name="${escapeHtml(deal.name)}">Ko'rish</button>
      </div>
    </article>
  `).join("");

  document.querySelector("#dealCount").textContent = `${items.length} ta`;
  dealGrid.querySelectorAll("[data-name]").forEach((button) => {
    button.addEventListener("click", () => openDeal(button));
  });
}

function filterDeals(category) {
  const matches = getDeals().filter((deal) => deal.category === category);
  renderDeals(matches);
  document.querySelector("#dealTitle").textContent = category;
  document.querySelector(".deals-section").scrollIntoView({ behavior: "smooth" });
  showToast(`${matches.length} ta taklif topildi`);
}

function openDeal(button) {
  const url = button.dataset.url;
  if (url) {
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    showToast(`${button.dataset.name} uchun affiliate havola hali qo'shilmagan`);
  }
}

function openModal() {
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => backdrop.querySelector("input").focus(), 0);
}

function closeModal() {
  backdrop.hidden = true;
  document.body.style.overflow = "";
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value || "";
  return div.innerHTML;
}

categorySelect.innerHTML = categories
  .map((item) => `<option>${item.name}</option>`)
  .join("");

document.querySelector("#addLinkButton").addEventListener("click", openModal);
document.querySelector("#closeModal").addEventListener("click", closeModal);
backdrop.addEventListener("click", (event) => {
  if (event.target === backdrop) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

document.querySelector("#linkForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const deals = getSavedDeals();
  deals.unshift({
    name: form.get("name").trim(),
    category: form.get("category"),
    price: form.get("price").trim(),
    url: form.get("url").trim()
  });
  localStorage.setItem("qulaytop_deals", JSON.stringify(deals));
  event.currentTarget.reset();
  closeModal();
  renderDeals();
  showToast("Affiliate taklif saqlandi");
});

document.querySelector("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = document.querySelector("#searchInput").value.trim().toLowerCase();
  if (!query) {
    renderDeals();
    document.querySelector("#dealTitle").textContent = "Bugungi eng foydalilar";
    return;
  }
  const matches = getDeals().filter((deal) =>
    `${deal.name} ${deal.category} ${deal.price}`.toLowerCase().includes(query)
  );
  renderDeals(matches);
  document.querySelector("#dealTitle").textContent = `"${query}" natijalari`;
  document.querySelector(".deals-section").scrollIntoView({ behavior: "smooth" });
  showToast(`${matches.length} ta taklif topildi`);
});

document.querySelectorAll("[data-action='latest']").forEach((button) => {
  button.addEventListener("click", () =>
    document.querySelector(".deals-section").scrollIntoView({ behavior: "smooth" })
  );
});
document.querySelector("[data-action='home']").addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" })
);

function openTelegram() {
  const savedChannel = localStorage.getItem("qulaykurs_telegram") || "https://t.me/+GSxaqgNlhHoxMmUy";
  if (savedChannel) {
    window.open(savedChannel, "_blank", "noopener,noreferrer");
    return;
  }

  const channel = window.prompt("Telegram kanal havolasini kiriting (masalan: https://t.me/qulaykurs)");
  if (!channel) return;

  try {
    const url = new URL(channel);
    if (!["https:", "http:"].includes(url.protocol)) throw new Error();
    localStorage.setItem("qulaykurs_telegram", url.toString());
    showToast("Telegram kanal havolasi saqlandi");
  } catch {
    showToast("Noto'g'ri Telegram havolasi");
  }
}
document.querySelector("#openTelegram").addEventListener("click", openTelegram);
document.querySelector("#subscribeButton").addEventListener("click", openTelegram);

renderCategories();
renderDeals();
