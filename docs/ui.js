"use strict";
/* CycleFuel tabbed UI: Today / 7-day plan / Explore / Track.
   One section at a time instead of one long scroll. Hash-routed
   (#today #week #explore #track) so links/back button work; on mobile
   the tab bar becomes a fixed bottom bar (CSS). No feature removed —
   every card from the old single page lives in exactly one panel. */
(function () {
  const TABS = ["today", "week", "explore", "track"];
  function activate(name, doc) {
    doc = doc || (typeof document !== "undefined" ? document : null);
    if (!doc || !TABS.includes(name)) return false;
    for (const t of TABS) {
      const panel = doc.getElementById("panel-" + t);
      const tab = doc.getElementById("tab-" + t);
      if (panel) panel.hidden = t !== name;
      if (tab) tab.setAttribute("aria-selected", t === name ? "true" : "false");
    }
    return true;
  }
  function fromHash(hash) {
    const name = String(hash || "").replace(/^#/, "");
    return TABS.includes(name) ? name : "today";
  }
  if (typeof document !== "undefined") {
    const show = (name, push) => {
      if (!activate(name)) return;
      if (push && location.hash !== "#" + name) history.pushState(null, "", "#" + name);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.querySelectorAll(".tab[data-tab]").forEach((tab) =>
      tab.addEventListener("click", () => show(tab.dataset.tab, true)));
    // Any "see 7-day / build plan" button anywhere jumps to its tab.
    document.addEventListener("click", (e) => {
      const go = e.target.closest && e.target.closest("[data-goto]");
      if (go) show(go.dataset.goto, true);
    });
    addEventListener("hashchange", () => activate(fromHash(location.hash)));
    // A fresh plan always lands on Today, even if built from another tab.
    // Rebuild/swap/dislike re-renders keep the current tab (keepTab).
    document.addEventListener("cf-plan", (e) => {
      if (!(e.detail && e.detail.keepTab)) activate("today");
    });
    activate(fromHash(location.hash));
  }
  const api = { TABS, activate, fromHash };
  if (typeof window !== "undefined") window.CF_UI = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
