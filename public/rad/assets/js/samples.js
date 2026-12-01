/* ---------- sample galleries (ImageNet + text-to-image) ----------
   Data lives in samples-data.js. */
(() => {
  const D = window.RAD_SAMPLES;
  if (!D) return;
  const nice = s => s.replace(/_\d+$/, "").replace(/_/g, " "); // "red_fox_2" -> "red fox"

  /* ImageNet */
  const gin = document.getElementById("gal-in");
  D.imagenet.forEach(name => {
    const f = document.createElement("figure");
    f.innerHTML = `<img src="/rad/assets/img/imagenet/gallery/${name}.jpg" alt="RAD sample: ${nice(name)}" loading="lazy"><figcaption>${nice(name)}</figcaption>`;
    gin.appendChild(f);
  });

  /* text-to-image, per backbone */
  const seg = document.getElementById("t2i-seg"), grid = document.getElementById("gal-t2i");
  const models = Object.keys(D.t2i);
  const btns = models.map(m => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.textContent = m;
    b.addEventListener("click", () => show(m));
    seg.appendChild(b);
    return b;
  });

  if (models.length < 2) seg.style.display = "none"; // a single backbone needs no tab switch

  function show(m) {
    const M = D.t2i[m];
    btns.forEach((b, i) => { const on = models[i] === m; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    document.getElementById("t2i-model").textContent = `RAD-${m}`;
    document.getElementById("t2i-blurb").textContent = M.blurb || "";
    grid.innerHTML = "";
    if (!M.items.length) {
      grid.innerHTML = `<div class="empty">RAD-${m} samples coming soon.</div>`;
      return;
    }
    M.items.forEach(it => {
      const f = document.createElement("figure");
      f.innerHTML = `<img src="/rad/assets/img/t2i/${M.folder}/${it.src}.jpg" alt="${it.prompt.replace(/"/g, "&quot;")}" loading="lazy"><figcaption>“${it.prompt}”</figcaption>`;
      grid.appendChild(f);
    });
  }
  show(models[0]);
})();
