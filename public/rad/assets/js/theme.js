/* ---------- light / dark theme ----------
   The inline script in index.html sets <html data-theme> before first paint (saved choice,
   else the system setting). This file wires the toggle button and follows the system
   setting until the reader picks a theme themselves. */
(() => {
  const root = document.documentElement, KEY = "rad-theme";
  const btn = document.getElementById("theme-btn"), tip = document.getElementById("theme-tip");
  if (!btn) return;
  const saved = () => { try { const v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; } catch (e) { return null; } };
  function apply(theme) {
    root.dataset.theme = theme;
    const dark = theme === "dark";
    btn.setAttribute("aria-pressed", dark);
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    tip.textContent = dark ? "Light mode" : "Dark mode";
    dispatchEvent(new Event("rad:theme"));
  }
  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply(next);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { if (!saved()) apply(e.matches ? "dark" : "light"); });
  apply(root.dataset.theme === "dark" ? "dark" : "light");
})();
