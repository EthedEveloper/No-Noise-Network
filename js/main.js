/* ============================================================
   No-Noise Network - shared scripts
   Mobile nav · newsletter · FAQ accordion · store cart
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Mobile hamburger menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navLinks.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Newsletter signup (demo - front-end only) ---------- */
  document.querySelectorAll(".newsletter-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var wrap = form.closest(".newsletter-wrap");
      var success = wrap ? wrap.querySelector(".newsletter-success") : null;
      form.style.display = "none";
      if (success) success.classList.add("show");
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    var panel = item.querySelector(".faq-a");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      panel.style.maxHeight = isOpen ? panel.scrollHeight + "px" : null;
    });
  });

  /* ============================================================
     Store cart - localStorage, shared across pages via main.js
     ============================================================ */

  var PRODUCTS = {
    daypack: { name: "Trail Daypack 20L", price: 48 },
    bottle:  { name: "Insulated Steel Bottle 1L", price: 24 },
    socks:   { name: "Merino Hiking Socks (2-Pack)", price: 18 },
    hoodie:  { name: "Sun Hoodie UPF 50", price: 42 },
    poles:   { name: "Compact Trekking Poles", price: 56 },
    journal: { name: "No-Noise Travel Journal", price: 15 }
  };
  var CART_KEY = "nnn-cart";

  function getCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) {}
  }

  function cartQty(cart) {
    return Object.keys(cart).reduce(function (sum, id) { return sum + (cart[id] || 0); }, 0);
  }

  function cartTotal(cart) {
    return Object.keys(cart).reduce(function (sum, id) {
      return PRODUCTS[id] ? sum + PRODUCTS[id].price * cart[id] : sum;
    }, 0);
  }

  function money(n) { return "$" + n.toFixed(2); }

  function updateBadges() {
    var qty = cartQty(getCart());
    document.querySelectorAll(".cart-count").forEach(function (badge) {
      badge.textContent = qty;
      badge.classList.toggle("show", qty > 0);
    });
  }

  /* Render the cart panel (store page only) */
  function renderCart() {
    var linesEl = document.getElementById("cart-lines");
    if (!linesEl) return;
    var cart = getCart();
    var ids = Object.keys(cart).filter(function (id) { return PRODUCTS[id] && cart[id] > 0; });
    var totalEl = document.getElementById("cart-total-value");
    var emptyEl = document.getElementById("cart-empty");
    var checkoutBtn = document.getElementById("checkout-btn");

    linesEl.innerHTML = "";
    if (ids.length === 0) {
      if (emptyEl) emptyEl.style.display = "block";
      if (checkoutBtn) checkoutBtn.disabled = true;
    } else {
      if (emptyEl) emptyEl.style.display = "none";
      if (checkoutBtn) checkoutBtn.disabled = false;
      ids.forEach(function (id) {
        var line = document.createElement("div");
        line.className = "cart-line";
        line.innerHTML =
          '<span class="name"></span>' +
          '<button class="qty-btn" data-dec="' + id + '" aria-label="Decrease quantity">−</button>' +
          '<span class="qty"></span>' +
          '<button class="qty-btn" data-inc="' + id + '" aria-label="Increase quantity">+</button>' +
          '<span class="line-total"></span>' +
          '<button class="cart-remove" data-remove="' + id + '">Remove</button>';
        line.querySelector(".name").textContent = PRODUCTS[id].name;
        line.querySelector(".qty").textContent = cart[id];
        line.querySelector(".line-total").textContent = money(PRODUCTS[id].price * cart[id]);
        linesEl.appendChild(line);
      });
    }
    if (totalEl) totalEl.textContent = money(cartTotal(cart));
    updateBadges();
  }

  /* Add-to-cart buttons */
  document.querySelectorAll("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-add");
      if (!PRODUCTS[id]) return;
      var cart = getCart();
      cart[id] = (cart[id] || 0) + 1;
      saveCart(cart);
      renderCart();
      var original = btn.textContent;
      btn.textContent = "Added ✓";
      btn.disabled = true;
      setTimeout(function () {
        btn.textContent = original;
        btn.disabled = false;
      }, 1100);
    });
  });

  /* Quantity / remove controls (event delegation inside cart panel) */
  var cartCard = document.getElementById("cart-card");
  if (cartCard) {
    cartCard.addEventListener("click", function (e) {
      var inc = e.target.closest("[data-inc]");
      var dec = e.target.closest("[data-dec]");
      var rem = e.target.closest("[data-remove]");
      if (!inc && !dec && !rem) return;
      var cart = getCart();
      if (inc) {
        var i = inc.getAttribute("data-inc");
        cart[i] = (cart[i] || 0) + 1;
      } else if (dec) {
        var d = dec.getAttribute("data-dec");
        cart[d] = (cart[d] || 0) - 1;
        if (cart[d] <= 0) delete cart[d];
      } else if (rem) {
        delete cart[rem.getAttribute("data-remove")];
      }
      saveCart(cart);
      renderCart();
    });
  }

  /* Demo checkout */
  var checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
      var cart = getCart();
      if (cartQty(cart) === 0) return;
      var total = cartTotal(cart);
      var orderNo = "NNN-" + Math.floor(10000 + Math.random() * 90000);
      saveCart({});
      renderCart();
      var confirm = document.getElementById("order-confirm");
      if (confirm) {
        confirm.innerHTML =
          "<strong>Order confirmed - thank you!</strong>" +
          "Order <b>" + orderNo + "</b> · Total charged (demo): <b>" + money(total) + "</b><br>" +
          "This demo checkout doesn't process real payments. A confirmation email would normally land in your inbox.";
        confirm.classList.add("show");
        confirm.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  updateBadges();
  renderCart();
})();

/* Booking / checkout - Pricing page only (no-ops elsewhere).
   Traveler count lives here, at booking: Escape per-person rates
   earn a group discount as party size grows; Planned For You is
   one flat fee per trip whose per-person share is shown. */
(function () {
  var form = document.getElementById('book-form');
  if (!form) return;
  var TRIPS = {
    'grand-canyon': { base: 1450, kind: 'escape', name: 'Grand Canyon' },
    'yellowstone': { base: 1890, kind: 'escape', name: 'Yellowstone' },
    'zion-bryce': { base: 1275, kind: 'escape', name: 'Zion & Bryce' },
    'planned': { base: 349, kind: 'flat', name: 'Planned For You' }
  };
  /* Discount starts at 3+ solo/2 pay base - the modal booking unit - then 3 = 10%, 4 = 15%, 5+ = 20%.
     Percentages are draft math for Tammy/Heather to confirm before launch. */
  var DISCOUNT = { 1: 0, 2: 0, 3: 0.10, 4: 0.15, 5: 0.20, 6: 0.20, 7: 0.20, 8: 0.20 };
  /* Guest-favor pricing: floor to whole dollars, with a strictly-decreasing
     guard - once discounts start, each tier = min(floored, prev tier - 1),
     so every added traveler visibly drops the per-person rate. */
  function perPerson(base, n) {
    var prev = null;
    var prevD = 0;
    var per = base;
    for (var t = 1; t <= n; t++) {
      var d = DISCOUNT[t] || 0;
      per = Math.floor(base * (1 - d));
      /* Guard only when a new discount tier kicks in - inside the flat
         5+ bracket the per-person rate correctly stays put. */
      if (prev !== null && d > prevD && per >= prev) per = prev - 1;
      prev = per;
      prevD = d;
    }
    return per;
  }
  var sel = document.getElementById('book-trip');
  var countEl = document.getElementById('trav-count');
  var noteEl = document.getElementById('trav-note');
  var rateLabel = document.getElementById('line-rate-label');
  var rateEl = document.getElementById('line-rate');
  var discRow = document.getElementById('line-discount-row');
  var discEl = document.getElementById('line-discount');
  var totalEl = document.getElementById('line-total');
  var travelers = 1;
  function money(n) { return '$' + n.toLocaleString(); }
  function render() {
    var trip = TRIPS[sel.value];
    countEl.textContent = travelers;
    noteEl.textContent = travelers === 1 ? 'Solo traveler' : 'One group of ' + travelers + ' (max 8 per Escape)';
    if (trip.kind === 'escape') {
      var d = DISCOUNT[travelers] || 0;
      var per = perPerson(trip.base, travelers);
      rateLabel.textContent = 'Per person';
      rateEl.textContent = money(per);
      if (d > 0) { discRow.hidden = false; discEl.textContent = Math.round(d * 100) + '% off per person'; }
      else { discRow.hidden = true; }
      totalEl.textContent = money(per * travelers);
    } else {
      rateLabel.textContent = 'Design fee (per trip)';
      rateEl.textContent = money(trip.base);
      discRow.hidden = false;
      discEl.textContent = travelers === 1 ? 'Covers your whole itinerary' : 'About ' + money(Math.round(trip.base / travelers)) + ' per person, split ' + travelers + ' ways';
      totalEl.textContent = money(trip.base);
    }
  }
  document.getElementById('trav-minus').addEventListener('click', function () { if (travelers > 1) { travelers--; render(); } });
  document.getElementById('trav-plus').addEventListener('click', function () { if (travelers < 8) { travelers++; render(); } });
  sel.addEventListener('change', render);
  document.querySelectorAll('[data-book-trip]').forEach(function (a) {
    a.addEventListener('click', function () { sel.value = a.getAttribute('data-book-trip'); render(); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    document.getElementById('book-success').hidden = false;
  });
  render();
})();
