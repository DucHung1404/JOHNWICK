(() => {
  "use strict";

  const formatPrice = (value) => `${Number(value).toLocaleString("vi-VN")}₫`;
  const body = document.body;
  const overlay = document.querySelector(".page-overlay");
  const cartDrawer = document.querySelector(".cart-drawer");
  const cartItems = document.querySelector(".cart-items");
  const cartButtons = document.querySelectorAll(".cart-toggle");
  const toast = document.querySelector(".toast");
  let toastTimer;
  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem("nexa-cart")) || [];
  } catch (_) {
    cart = [];
  }

  const products = {};
  document.querySelectorAll(".product-card").forEach((card) => {
    products[card.dataset.id] = {
      id: card.dataset.id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      oldPrice: Number(card.dataset.oldPrice),
      image: card.dataset.image,
      spec: card.dataset.spec,
      description: card.dataset.description,
      type: card.querySelector(".product-type")?.textContent || "LINH KIỆN"
    };
  });

  const buildProducts = {
    office: { id: "build-office", name: "NEXA / WORK S", price: 9990000, image: "image-search/gaming-pc.jpg" },
    gaming: { id: "build-gaming", name: "NEXA / NEON 5060", price: 28990000, image: "image-search/gaming-pc-components-black-background-rt-5.jpg" },
    creator: { id: "build-creator", name: "NEXA / STUDIO X", price: 52990000, image: "image-search/gaming-pc.jpg" }
  };

  const saveCart = () => {
    localStorage.setItem("nexa-cart", JSON.stringify(cart));
    renderCart();
  };

  const renderCart = () => {
    if (!cartItems || !cartDrawer) return;
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    document.querySelectorAll(".cart-count, .drawer-count").forEach((element) => { element.textContent = count; });
    const subtotalElement = cartDrawer.querySelector(".cart-subtotal strong");
    if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);

    if (!cart.length) {
      cartItems.innerHTML = '<div class="empty-cart"><span>□</span><strong>Giỏ hàng đang trống</strong><p>Chọn linh kiện hoặc cấu hình bạn quan tâm.</p></div>';
      return;
    }

    cartItems.innerHTML = cart.map((item) => `
      <article class="cart-item" data-cart-id="${item.id}">
        <img src="${item.image}" alt="" loading="lazy">
        <div>
          <h3>${item.name}</h3>
          <p>${formatPrice(item.price)}</p>
          <div class="cart-item-controls">
            <button type="button" data-action="minus" aria-label="Giảm số lượng">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-action="plus" aria-label="Tăng số lượng">+</button>
          </div>
        </div>
        <button class="cart-remove" type="button" data-action="remove" aria-label="Xóa ${item.name}">×</button>
      </article>
    `).join("");
  };

  const showToast = (name) => {
    if (!toast) return;
    const title = toast.querySelector("strong");
    if (title) title.textContent = `Đã thêm ${name}`;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  };

  const addToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    saveCart();
    showToast(product.name);
  };

  const openCart = () => {
    if (!cartDrawer || !overlay) return;
    cartDrawer.classList.add("open");
    cartDrawer.inert = false;
    overlay.hidden = false;
    body.classList.add("locked");
    cartDrawer.querySelector(".drawer-close")?.focus();
  };

  const closeCart = () => {
    if (!cartDrawer || !overlay) return;
    cartDrawer.classList.remove("open");
    cartDrawer.inert = true;
    overlay.hidden = true;
    body.classList.remove("locked");
  };

  cartButtons.forEach((button) => button.addEventListener("click", openCart));
  cartDrawer?.querySelector(".drawer-close")?.addEventListener("click", closeCart);
  cartDrawer?.querySelector(".checkout-button")?.addEventListener("click", closeCart);
  overlay?.addEventListener("click", closeCart);
  cartItems?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    const itemElement = event.target.closest("[data-cart-id]");
    if (!button || !itemElement) return;
    const item = cart.find((entry) => entry.id === itemElement.dataset.cartId);
    if (!item) return;
    if (button.dataset.action === "plus") item.quantity += 1;
    if (button.dataset.action === "minus") item.quantity -= 1;
    if (button.dataset.action === "remove" || item.quantity <= 0) cart = cart.filter((entry) => entry.id !== item.id);
    saveCart();
  });

  document.querySelectorAll(".add-cart").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".product-card");
      if (card && products[card.dataset.id]) addToCart(products[card.dataset.id]);
    });
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector(".mobile-nav");
  const closeMenu = () => {
    menuToggle?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    mobileNav?.classList.remove("open");
    if (mobileNav) mobileNav.inert = true;
    body.classList.remove("locked");
  };
  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileNav?.classList.toggle("open", isOpen);
    if (mobileNav) mobileNav.inert = !isOpen;
    body.classList.toggle("locked", isOpen);
  });
  mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  const searchToggle = document.querySelector(".search-toggle");
  const searchPanel = document.querySelector(".search-panel");
  const globalSearch = document.querySelector("#global-search");
  const closeSearch = () => {
    searchPanel?.classList.remove("open");
    if (searchPanel) searchPanel.inert = true;
    searchToggle?.setAttribute("aria-expanded", "false");
  };
  searchToggle?.addEventListener("click", () => {
    const isOpen = !searchPanel?.classList.contains("open");
    searchPanel?.classList.toggle("open", isOpen);
    if (searchPanel) searchPanel.inert = !isOpen;
    searchToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) setTimeout(() => globalSearch?.focus(), 100);
  });
  document.querySelector(".search-close")?.addEventListener("click", closeSearch);
  globalSearch?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const query = globalSearch.value.trim();
    if (body.dataset.page === "home") {
      const productSearch = document.querySelector("#product-search");
      if (productSearch) {
        productSearch.value = query;
        productSearch.dispatchEvent(new Event("input"));
        document.querySelector("#san-pham")?.scrollIntoView();
      }
    } else {
      window.location.href = `index.html?q=${encodeURIComponent(query)}#san-pham`;
    }
    closeSearch();
  });

  let activeFilter = "all";
  const productSearch = document.querySelector("#product-search");
  const filterProducts = () => {
    const query = (productSearch?.value || "").trim().toLocaleLowerCase("vi");
    let visibleCount = 0;
    document.querySelectorAll(".product-card").forEach((card) => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = !query || `${card.dataset.name} ${card.dataset.spec}`.toLocaleLowerCase("vi").includes(query);
      const visible = matchesCategory && matchesSearch;
      card.classList.toggle("filtered-out", !visible);
      if (visible) visibleCount += 1;
    });
    const noResults = document.querySelector(".no-results");
    if (noResults) noResults.hidden = visibleCount > 0;
  };
  document.querySelectorAll(".filter-button").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      document.querySelectorAll(".filter-button").forEach((item) => item.classList.toggle("active", item === button));
      filterProducts();
    });
  });
  document.querySelectorAll("[data-filter-link]").forEach((link) => {
    link.addEventListener("click", () => {
      activeFilter = link.dataset.filterLink;
      document.querySelectorAll(".filter-button").forEach((button) => button.classList.toggle("active", button.dataset.filter === activeFilter));
      setTimeout(filterProducts, 100);
    });
  });
  productSearch?.addEventListener("input", filterProducts);
  const urlQuery = new URLSearchParams(window.location.search).get("q");
  if (urlQuery && productSearch) {
    productSearch.value = urlQuery;
    filterProducts();
  }

  const modal = document.querySelector(".product-modal");
  let modalProduct = null;
  document.querySelectorAll(".quick-view").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".product-card");
      modalProduct = products[card.dataset.id];
      if (!modal || !modalProduct) return;
      const image = modal.querySelector("img");
      image.src = modalProduct.image;
      image.alt = modalProduct.name;
      modal.querySelector(".modal-type").textContent = modalProduct.type;
      modal.querySelector("h2").textContent = modalProduct.name;
      modal.querySelector(".modal-spec").textContent = modalProduct.spec;
      modal.querySelector(".modal-description").textContent = modalProduct.description;
      modal.querySelector(".modal-price strong").textContent = formatPrice(modalProduct.price);
      modal.querySelector(".modal-price del").textContent = formatPrice(modalProduct.oldPrice);
      modal.showModal();
      body.classList.add("locked");
    });
  });
  const closeModal = () => {
    modal?.close();
    body.classList.remove("locked");
  };
  modal?.querySelector(".modal-close")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  modal?.querySelector(".modal-add")?.addEventListener("click", () => {
    if (modalProduct) addToCart(modalProduct);
    closeModal();
  });

  const builds = {
    office: {
      code: "NEXA / WORK S", title: "Gọn, mượt và bền bỉ cho ngày làm việc.", price: 9990000,
      specs: [["CPU", "Intel Core i5-12400"], ["RAM", "16GB DDR4 3200"], ["SSD", "NVMe 500GB Gen3"], ["PSU", "500W 80+ Bronze"]]
    },
    gaming: {
      code: "NEXA / NEON 5060", title: "Khung hình cao, sẵn sàng chiến game 2K.", price: 28990000,
      specs: [["CPU", "AMD Ryzen 5 9600X"], ["VGA", "GeForce RTX 5060 8GB"], ["RAM", "32GB DDR5 6000"], ["SSD", "NVMe 1TB Gen4"]]
    },
    creator: {
      code: "NEXA / STUDIO X", title: "Dựng nhanh, render khỏe, đa nhiệm thoải mái.", price: 52990000,
      specs: [["CPU", "AMD Ryzen 9 9900X"], ["VGA", "GeForce RTX 5070 12GB"], ["RAM", "64GB DDR5 6000"], ["SSD", "NVMe 2TB Gen4"]]
    }
  };
  let activeBuild = "office";
  document.querySelectorAll(".build-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeBuild = tab.dataset.build;
      const build = builds[activeBuild];
      document.querySelectorAll(".build-tab").forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
      });
      document.querySelector("#build-panel").setAttribute("aria-labelledby", tab.id);
      document.querySelector("#build-code").textContent = build.code;
      document.querySelector("#build-title").textContent = build.title;
      document.querySelector("#build-price").textContent = formatPrice(build.price);
      document.querySelector("#build-specs").innerHTML = build.specs.map(([label, value]) => `<li><span>${label}</span><strong>${value}</strong></li>`).join("");
    });
    tab.addEventListener("keydown", (event) => {
      const tabs = Array.from(document.querySelectorAll(".build-tab"));
      const index = tabs.indexOf(tab);
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
        : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length
          : event.key === "Home" ? 0
            : event.key === "End" ? tabs.length - 1
              : -1;
      if (next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });
  });
  document.querySelector("#build-add")?.addEventListener("click", () => addToCart(buildProducts[activeBuild]));

  document.querySelectorAll(".faq-item button").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const isOpening = !item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((faq) => {
        faq.classList.remove("open");
        faq.querySelector("button").setAttribute("aria-expanded", "false");
      });
      if (isOpening) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  const budgetRange = document.querySelector("#budget-range");
  const budgetOutput = document.querySelector("#budget-output");
  const updateBudget = () => {
    if (!budgetRange || !budgetOutput) return;
    budgetOutput.textContent = Number(budgetRange.value) >= 100 ? "100+ triệu" : `${budgetRange.value} triệu`;
    const progress = ((budgetRange.value - budgetRange.min) / (budgetRange.max - budgetRange.min)) * 100;
    budgetRange.style.background = `linear-gradient(90deg, var(--orange) ${progress}%, #b7bbb6 ${progress}%)`;
  };
  budgetRange?.addEventListener("input", updateBudget);
  updateBudget();

  const consultForm = document.querySelector("#consult-form");
  const setError = (field, message) => {
    field.closest(".form-field")?.classList.toggle("invalid", Boolean(message));
    const error = field.closest(".form-field")?.querySelector(".field-error");
    if (error) error.textContent = message;
  };
  consultForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = consultForm.elements.name;
    const phone = consultForm.elements.phone;
    const purpose = consultForm.querySelector('input[name="purpose"]:checked');
    const consent = consultForm.elements.consent;
    const cleanPhone = phone.value.replace(/\s/g, "");
    let valid = true;

    setError(name, "");
    setError(phone, "");
    consultForm.querySelector('[data-error-for="purpose"]').textContent = "";
    consultForm.querySelector('[data-error-for="consent"]').textContent = "";
    if (name.value.trim().length < 2) { setError(name, "Vui lòng nhập họ tên hợp lệ."); valid = false; }
    if (!/^(0|\+84)[0-9]{9,10}$/.test(cleanPhone)) { setError(phone, "Vui lòng nhập đúng số điện thoại Việt Nam."); valid = false; }
    if (!purpose) { consultForm.querySelector('[data-error-for="purpose"]').textContent = "Vui lòng chọn một nhu cầu."; valid = false; }
    if (!consent.checked) { consultForm.querySelector('[data-error-for="consent"]').textContent = "Bạn cần đồng ý để gửi yêu cầu."; valid = false; }

    if (!valid) {
      consultForm.querySelector(".invalid input")?.focus();
      return;
    }
    consultForm.hidden = true;
    const success = document.querySelector(".form-success");
    success?.classList.add("show");
    if (success) success.inert = false;
    success?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  document.querySelector(".reset-form")?.addEventListener("click", () => {
    const success = document.querySelector(".form-success");
    success?.classList.remove("show");
    if (success) success.inert = true;
    consultForm.hidden = false;
    consultForm.reset();
    updateBudget();
    consultForm.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .08 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

  const backToTop = document.querySelector(".back-to-top");
  window.addEventListener("scroll", () => backToTop?.classList.toggle("visible", window.scrollY > 700), { passive: true });
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeSearch();
    closeMenu();
    if (cartDrawer?.classList.contains("open")) closeCart();
    if (modal?.open) closeModal();
  });

  renderCart();
})();
