// SQL & PostgreSQL Academy — Monetization & Entitlement Engine (Stripe Ready)
window.ACADEMY_BILLING = (function () {
  const STORAGE_KEY = "sql_postgres_academy_entitlement_v1";
  const WAITLIST_KEY = "sql_postgres_academy_waitlist_v1";
  const CONFIG = {
    mode: "prelaunch",
    checkoutEndpoint: "/api/create-checkout-session",
    paymentLinks: { pro_monthly: "", pro_annual: "", team_monthly: "", team_annual: "" },
    validCoupons: {
      SQLLAUNCH25: { pct: 25, label: "Launch 25% OFF" },
      BUDAPEST2026: { pct: 30, label: "Budapest Dev 30% OFF" },
      NGDALLACCESS: { pct: 40, label: "NGD 23-Academy Pass 40% OFF" }
    }
  };
  function getState() { try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch (_) {} return { tier: "free", founderPreview: false, coupon: null }; }
  function saveState(n) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(n)); } catch (_) {} return n; }
  function hasProAccess() { const s = getState(); return s.tier === "pro" || s.tier === "team" || Boolean(s.founderPreview); }
  function setFounderPreview(e) { const s = getState(); s.founderPreview = Boolean(e); return saveState(s); }
  function validateCoupon(code) { const c = (code || "").trim().toUpperCase(); const h = CONFIG.validCoupons[c] || null; if (h) { const s = getState(); s.coupon = { code: c, ...h }; saveState(s); } return h; }
  function recordWaitlist(email, plan, cycle) {
    const list = (() => { try { return JSON.parse(localStorage.getItem(WAITLIST_KEY) || "[]"); } catch (_) { return []; } })();
    list.push({ email, plan, cycle, coupon: getState().coupon?.code || null, ts: new Date().toISOString() });
    try { localStorage.setItem(WAITLIST_KEY, JSON.stringify(list)); } catch (_) {}
    return list.length;
  }
  async function startCheckout(plan, cycle, email) {
    const k = plan + "_" + cycle;
    if (CONFIG.mode === "stripe" && CONFIG.paymentLinks[k]) { window.open(CONFIG.paymentLinks[k], "_blank", "noopener"); return { redirected: true }; }
    recordWaitlist(email, plan, cycle);
    return { redirected: false, waitlisted: true };
  }
  return { CONFIG, getState, hasProAccess, setFounderPreview, validateCoupon, recordWaitlist, startCheckout };
})();
