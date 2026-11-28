(function () {
  var DATA = window.DEALS_DATA;
  var root = document.getElementById("app");
  if (!DATA || !root) return;

  var deals = DATA.deals.map(function (d) {
    var disc = Math.round(((d.usual_price - d.sale_price) / d.usual_price) * 100);
    var sav = Math.round((d.usual_price - d.sale_price) * 100) / 100;
    return Object.assign({}, d, { discount_pct: disc, savings: sav });
  });

  var state = {
    search: "",
    category: "all",
    store: "all",
    minDiscount: 0,
    sort: "discount",
    routeId: null
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "text") node.textContent = attrs[k];
        else if (k === "class") node.className = attrs[k];
        else if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), attrs[k]);
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  function fmtMoney(n) {
    return "$" + (Number.isInteger(n) ? n.toLocaleString() : n.toFixed(2));
  }

  function sigClass(sig) {
    if (sig === "Record Low") return "sig-badge sig-low";
    if (sig === "Strong Deal") return "sig-badge sig-strong";
    return "sig-badge sig-routine";
  }

  function parseHash() {
    var h = window.location.hash || "#/";
    if (h.indexOf("#/deal/") === 0) {
      state.routeId = h.slice(7);
    } else {
      state.routeId = null;
    }
  }

  function filteredDeals() {
    var q = state.search.trim().toLowerCase();
    var list = deals.filter(function (d) {
      if (state.category !== "all" && d.category !== state.category) return false;
      if (state.store !== "all" && d.store !== state.store) return false;
      if (d.discount_pct < state.minDiscount) return false;
      if (q) {
        var hay = (d.title + " " + d.store + " " + d.category + " " + d.source).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === "savings") return b.savings - a.savings;
      if (state.sort === "price") return a.sale_price - b.sale_price;
      return b.discount_pct - a.discount_pct;
    });
    return list;
  }

  function renderHeader() {
    return el("header", { class: "header" }, [
      el("div", { class: "brand" }, [
        el("div", { class: "logo", text: "BF" }),
        el("div", null, [
          el("h1", { text: DATA.site_name }),
          el("p", { class: "sub", text: "Verified Black Friday & Cyber Monday deals with price-history signals" })
        ])
      ]),
      el("div", { class: "verified-pill" }, [
        "Prices checked: ",
        el("strong", { text: DATA.checked_label })
      ])
    ]);
  }

  function renderDetail(deal) {
    return el("div", { class: "wrap" }, [
      renderHeader(),
      el("article", { class: "detail-card" }, [
        el("button", {
          class: "back-btn",
          text: "← Back to all deals",
          onclick: function () { window.location.hash = "#/"; }
        }),
        el("div", { class: "card-top" }, [
          el("span", { class: "store-tag", text: deal.store + " · " + deal.category }),
          el("span", { class: sigClass(deal.signal), text: deal.signal })
        ]),
        el("h2", { style: "margin: 10px 0 4px; font-size: 22px;", text: deal.title }),
        el("p", { class: "sub", text: "Source: " + deal.source + " · Checked " + DATA.checked_label }),
        el("div", { class: "detail-grid" }, [
          el("div", { class: "d-box" }, [el("span", { text: "Sale Price" }), el("b", { style: "color:#10b981", text: fmtMoney(deal.sale_price) })]),
          el("div", { class: "d-box" }, [el("span", { text: "Usual Price" }), el("b", { text: fmtMoney(deal.usual_price) })]),
          el("div", { class: "d-box" }, [el("span", { text: "Discount / Savings" }), el("b", { style: "color:#f59e0b", text: "-" + deal.discount_pct + "% (" + fmtMoney(deal.savings) + ")" })])
        ]),
        el("div", { class: "evidence-box" }, [
          el("strong", { text: "Deal Signal Evidence (" + deal.signal + "): " }),
          document.createTextNode(deal.evidence)
        ]),
        el("a", {
          class: "btn-shop",
          href: deal.url,
          target: "_blank",
          rel: "noopener noreferrer",
          style: "display:inline-block; padding: 10px 18px; font-size: 14px;",
          text: "Open Deal at " + deal.store + " →"
        })
      ])
    ]);
  }

  function renderBoard() {
    var list = filteredDeals();
    var cats = Array.from(new Set(deals.map(function (d) { return d.category; }))).sort();
    var stores = Array.from(new Set(deals.map(function (d) { return d.store; }))).sort();
    var maxDisc = deals.reduce(function (m, d) { return Math.max(m, d.discount_pct); }, 0);
    var recordLows = deals.filter(function (d) { return d.signal === "Record Low"; }).length;
    var avgDisc = Math.round(deals.reduce(function (s, d) { return s + d.discount_pct; }, 0) / deals.length);

    var stats = el("section", { class: "stats-row" }, [
      el("div", { class: "stat-box" }, [el("div", { class: "stat-lbl", text: "Verified Deals" }), el("div", { class: "stat-val", text: String(deals.length) })]),
      el("div", { class: "stat-box" }, [el("div", { class: "stat-lbl", text: "Record Lows" }), el("div", { class: "stat-val", style: "color:#10b981", text: String(recordLows) })]),
      el("div", { class: "stat-box" }, [el("div", { class: "stat-lbl", text: "Top Discount" }), el("div", { class: "stat-val", text: maxDisc + "%" })]),
      el("div", { class: "stat-box" }, [el("div", { class: "stat-lbl", text: "Average Off" }), el("div", { class: "stat-val", style: "color:#38bdf8", text: avgDisc + "%" })])
    ]);

    var filters = el("section", { class: "filters" }, [
      el("input", {
        class: "inp",
        type: "search",
        placeholder: "Search product, store, category...",
        value: state.search,
        oninput: function (e) { state.search = e.target.value; updateGridOnly(); }
      }),
      el("select", {
        class: "sel",
        onchange: function (e) { state.category = e.target.value; render(); }
      }, [el("option", { value: "all", text: "All Categories" })].concat(cats.map(function (c) {
        var o = el("option", { value: c, text: c });
        if (state.category === c) o.selected = true;
        return o;
      }))),
      el("select", {
        class: "sel",
        onchange: function (e) { state.store = e.target.value; render(); }
      }, [el("option", { value: "all", text: "All Stores" })].concat(stores.map(function (s) {
        var o = el("option", { value: s, text: s });
        if (state.store === s) o.selected = true;
        return o;
      }))),
      el("select", {
        class: "sel",
        onchange: function (e) { state.minDiscount = Number(e.target.value); render(); }
      }, [0, 20, 35, 45].map(function (m) {
        var o = el("option", { value: String(m), text: m === 0 ? "Any Discount" : m + "%+ Off" });
        if (state.minDiscount === m) o.selected = true;
        return o;
      })),
      el("select", {
        class: "sel",
        onchange: function (e) { state.sort = e.target.value; render(); }
      }, [
        { k: "discount", t: "Sort: Highest % Off" },
        { k: "savings", t: "Sort: Biggest $ Savings" },
        { k: "price", t: "Sort: Lowest Price" }
      ].map(function (s) {
        var o = el("option", { value: s.k, text: s.t });
        if (state.sort === s.k) o.selected = true;
        return o;
      }))
    ]);

    return el("div", { class: "wrap" }, [
      renderHeader(),
      stats,
      filters,
      renderGrid(list)
    ]);
  }

  function renderGrid(list) {
    if (list.length === 0) {
      return el("div", { id: "deals-grid", class: "detail-card", text: "No deals match your current filters." });
    }
    return el("section", { id: "deals-grid", class: "grid" }, list.map(function (d) {
      return el("article", {
        class: "deal-card",
        onclick: function () { window.location.hash = "#/deal/" + d.id; }
      }, [
        el("div", null, [
          el("div", { class: "card-top" }, [
            el("span", { class: "store-tag", text: d.store }),
            el("span", { class: sigClass(d.signal), text: d.signal })
          ]),
          el("h3", { class: "deal-title", text: d.title }),
          el("div", { class: "deal-cat", text: d.category + " · " + d.source }),
          el("div", { class: "price-row" }, [
            el("span", { class: "sale-price", text: fmtMoney(d.sale_price) }),
            el("span", { class: "usual-price", text: fmtMoney(d.usual_price) }),
            el("span", { class: "disc-pill", text: "-" + d.discount_pct + "%" })
          ])
        ]),
        el("div", { class: "card-foot" }, [
          el("span", { text: "Checked " + DATA.checked_label }),
          el("a", {
            class: "btn-shop",
            href: d.url,
            target: "_blank",
            rel: "noopener noreferrer",
            text: "View Deal →",
            onclick: function (e) { e.stopPropagation(); }
          })
        ])
      ]);
    }));
  }

  function updateGridOnly() {
    var old = document.getElementById("deals-grid");
    if (old && old.parentNode) {
      old.parentNode.replaceChild(renderGrid(filteredDeals()), old);
    }
  }

  function render() {
    root.textContent = "";
    if (state.routeId) {
      var match = deals.find(function (d) { return d.id === state.routeId; });
      if (match) {
        root.appendChild(renderDetail(match));
        return;
      }
    }
    root.appendChild(renderBoard());
  }

  window.addEventListener("hashchange", function () {
    parseHash();
    render();
  });

  parseHash();
  render();
})();
