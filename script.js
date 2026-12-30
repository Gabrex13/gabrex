(() => {
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  const seen = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        seen.unobserve(e.target);
      }
    }),
  );
  $$(".rv").forEach((el) => seen.observe(el));

  const bar = $('[style*="scaleX(0)"]');
  const line = $('[style*="scaleY(0)"]');
  const header = $("header nav");
  const onScroll = () => {
    const p =
      scrollY /
      Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (line) {
      const r = line.parentElement.getBoundingClientRect();
      line.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height))})`;
    }
    header.style.background = scrollY > 20 ? "rgba(5,11,24,0.82)" : "";
    header.style.backdropFilter = scrollY > 20 ? "blur(14px)" : "";
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = $('button[aria-label="Menu"]');
  if (toggle) {
    const menu = document.createElement("div");
    menu.hidden = true;
    menu.style.cssText =
      "position:fixed;top:5rem;left:1rem;right:1rem;z-index:60;display:none;gap:1rem;padding:1.5rem;border-radius:1.5rem;background:#050b18f2;border:1px solid #60a5fa33";
    $$("header ul a").forEach((a) => menu.append(a.cloneNode(true)));
    document.body.append(menu);
    const set = (open) => {
      menu.hidden = !open;
      menu.style.display = open ? "grid" : "none";
      toggle.setAttribute("aria-expanded", open);
    };
    toggle.addEventListener("click", () => set(menu.hidden));
    menu.addEventListener("click", () => set(false));
  }

  const roles = document.body.dataset.roles.split("|").filter(Boolean);
  const caret = $(".animate-blink");
  if (caret && roles.length) {
    const text = document.createTextNode(roles[0]);
    caret.before(text);
    let i = 0,
      n = roles[0].length,
      back = true;
    const type = () => {
      n += back ? -1 : 1;
      text.textContent = roles[i].slice(0, n);
      let wait = back ? 40 : 70;
      if (!back && n === roles[i].length) {
        back = true;
        wait = 1800;
      } else if (back && n === 0) {
        back = false;
        i = (i + 1) % roles.length;
      }
      setTimeout(type, wait);
    };
    if (!still) setTimeout(type, 1800);
  }

  $$('[style*="radial-gradient"]').forEach((glow) => {
    glow.parentElement.addEventListener("pointermove", (e) => {
      const r = glow.getBoundingClientRect();
      glow.style.background = `radial-gradient(340px circle at ${e.clientX - r.left}px ${e.clientY - r.top}px, rgba(59,130,246,0.16), transparent 70%)`;
    });
  });

  const values = ["https://t.me/Gabrex", "gabrieltoma9999@gmail.com"];
  $$("#contact button").forEach((button, i) => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(values[i]);
        const old = button.innerHTML;
        button.textContent =
          document.documentElement.lang === "it" ? "Copiato" : "Copied";
        setTimeout(() => (button.innerHTML = old), 1600);
      } catch {
        prompt("", values[i]);
      }
    });
  });

  const canvas = $("canvas");
  if (canvas && !still) {
    const ctx = canvas.getContext("2d");
    const stars = Array.from({ length: 90 }, () => [
      Math.random(),
      Math.random(),
      Math.random() * 1.5 + 0.3,
    ]);
    const draw = (t) => {
      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);
      ctx.fillStyle = "#93c5fd";
      stars.forEach(([x, y, r]) => {
        ctx.globalAlpha = 0.25 + (0.4 * r) / 1.8;
        ctx.beginPath();
        ctx.arc(x * w, (y * h + t * r * 0.006) % h, r, 0, 7);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  const stage = $(".gh-stage");
  const coin = $(".gh-coin");
  if (!still) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      coin.style.setProperty(
        "--ry",
        `${((e.clientX - r.left) / r.width - 0.5) * 50}deg`,
      );
      coin.style.setProperty(
        "--rx",
        `${(0.5 - (e.clientY - r.top) / r.height) * 50}deg`,
      );
    });
    stage.addEventListener("pointerleave", () => coin.removeAttribute("style"));
  }

  const status = $(".gh-status");
  fetch("https://api.github.com/users/Gabrex13/repos?sort=updated&per_page=4")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((repos) => {
      status.textContent = repos.length ? "" : status.dataset.empty;
      repos.forEach((repo) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        const info = document.createElement("span");
        link.href = `https://github.com/Gabrex13/${encodeURIComponent(repo.name)}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = repo.name;
        info.textContent = [repo.language, repo.description]
          .filter(Boolean)
          .join(", ");
        link.append(info);
        item.append(link);
        $(".gh-repos").append(item);
      });
    })
    .catch(() => (status.textContent = status.dataset.error));
})();
