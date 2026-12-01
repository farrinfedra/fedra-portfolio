/* ---------- architecture walkthrough (detailed view) ----------
   The diagram's groups carry data-s = step index. One step is lit at a time, its arrows
   flow, and the caption under the diagram says what happens there. The Training /
   Generation switch changes where u_t comes from (step 3). */
(() => {
  const arch = document.getElementById("arch");
  if (!arch) return;
  const fig = document.getElementById("arch-fig"), scroller = document.getElementById("arch-scroll");
  const capEl = document.getElementById("arch-cap"), kEl = document.getElementById("arch-k");
  const dotsEl = document.getElementById("arch-dots"), playBtn = document.getElementById("arch-play");
  const segBtns = document.querySelectorAll("#arch-seg [data-arch]");
  const STEP_MS = 4600, SOURCE_STEP = 2;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // text between $...$ is typeset with KaTeX
  const STEPS = [
    "The noisy tokens $\\mathbf{x}_t$ are fed into SiT blocks $1$ to $\\ell$, which produce the hidden state $\\mathbf{x}_t^\\ell$.",
    "The hidden state is passed through the projector $h_\\phi$, a small MLP, which predicts the representation.",
    {
      train: "During training, $\\mathbf{u}_t$ is sampled from the teacher policy, which adds noise to the DINOv2 features of the clean image $\\mathbf{x}_0$. The alignment loss pulls the projector's prediction toward these features.",
      gen: "During generation, no encoder is needed. The model samples $\\mathbf{u}_t$ from its own policy $p_\\phi(\\mathbf{u}_t \\mid \\mathbf{x}_t)$.",
    },
    "$\\mathbf{u}_t$ is normalized, compressed into a single token with an MLP, and then scale-shifted with the conditioning embedding $\\mathbf{c}$. This gives $\\mathbf{u}_t^f$.",
    "The token $\\mathbf{u}_t^f$ is added back to the hidden state $\\mathbf{x}_t^\\ell$.",
    "The remaining SiT blocks $\\ell{+}1$ to $L$ predict the velocity $\\mathbf{v}_\\theta$, now conditioned on the representation.",
  ];
  const LAST = STEPS.length - 1;
  const groups = [...arch.querySelectorAll("[data-s]")];

  const plain = tex => tex.replace(/\\mathbf\{(.*?)\}/g, "$1").replace(/\\mid/g, "|").replace(/\\phi/g, "ϕ").replace(/\\theta/g, "θ").replace(/\\ell/g, "ℓ")
    .replace(/\^\{?(\w)\}?/g, "<sup>$1</sup>").replace(/_\{?(\w)\}?/g, "<sub>$1</sub>").replace(/[{}\\]/g, "");
  const renderCap = s => s.split("$").map((part, i) => {
    if (i % 2 === 0) return part;
    return window.katex ? katex.renderToString(part, { throwOnError: false }) : `<i>${plain(part)}</i>`;
  }).join("");

  let step = 0, mode = "train", timer = null, playing = false, userPaused = false, done = false;

  const dots = STEPS.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", `Step ${i + 1}`);
    b.addEventListener("click", () => { pause(true); setStep(i); });
    dotsEl.appendChild(b);
    return b;
  });

  function caption() {
    const c = STEPS[step];
    kEl.textContent = `${step + 1} / ${STEPS.length}`;
    capEl.innerHTML = renderCap(typeof c === "string" ? c : c[mode]);
  }
  // on narrow screens the diagram scrolls sideways: keep the lit step in view
  function centre(k) {
    if (scroller.scrollWidth <= scroller.clientWidth + 2) return;
    const boxes = groups.filter(g => +g.dataset.s === k).map(g => g.getBoundingClientRect());
    const l = Math.min(...boxes.map(b => b.left)), r = Math.max(...boxes.map(b => b.right)), host = scroller.getBoundingClientRect();
    const left = scroller.scrollLeft + (l + r) / 2 - (host.left + host.width / 2);
    scroller.scrollTo({ left: Math.max(0, left), behavior: still ? "auto" : "smooth" });
  }
  function setStep(k) {
    step = k; done = false;
    arch.classList.add("stepping");
    groups.forEach(g => { const s = +g.dataset.s; g.classList.toggle("cur", s === k); g.classList.toggle("done", s < k); });
    dots.forEach((d, i) => d.classList.toggle("on", i <= k));
    caption();
    centre(k);
  }
  // after the last step: light the whole diagram and wait for a replay
  function finish() {
    playing = false; done = true; clearTimeout(timer);
    arch.classList.remove("stepping");
    groups.forEach(g => g.classList.remove("cur", "done"));
    playBtn.textContent = "↺ replay";
  }
  function tick() {
    if (step >= LAST) { finish(); return; }
    setStep(step + 1);
    timer = setTimeout(tick, STEP_MS);
  }
  function play() {
    if (playing) return;
    playing = true; userPaused = false; playBtn.textContent = "❚❚ pause";
    clearTimeout(timer);
    if (done) setStep(0);
    timer = setTimeout(tick, STEP_MS);
  }
  function pause(byUser) {
    playing = false; clearTimeout(timer); playBtn.textContent = "▶ play";
    if (byUser) userPaused = true;
  }
  playBtn.addEventListener("click", () => (playing ? pause(true) : play()));

  /* training vs generation: jump to the step that differs */
  function show(m, jump) {
    mode = m; arch.dataset.mode = m;
    segBtns.forEach(b => { const on = b.dataset.arch === m; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    if (!jump) { caption(); return; }
    const wasPlaying = playing;
    pause(false);
    setStep(SOURCE_STEP);
    if (wasPlaying) play();
  }
  segBtns.forEach(b => b.addEventListener("click", () => show(b.dataset.arch, true)));

  show("train", false);
  setStep(0);
  window.addEventListener("load", caption); // typeset the caption once KaTeX is in
  if (still) return;                        // no autoplay: the dots and the play button still work

  // play while the diagram is on screen (it is hidden outside the detailed view)
  new IntersectionObserver(es => {
    if (es[0].isIntersecting) { if (!userPaused && !done) play(); }
    else if (playing) pause(false);
  }, { threshold: 0.35 }).observe(fig);
})();
