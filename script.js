/* =========================================================
   CINEMATIC SCROLL + WEBGL ENGINE
   Author: Architect-level implementation
   Purpose: Luxury portfolio experience
========================================================= */

/* =========================================================
   GLOBAL CONFIG
========================================================= */

const CONFIG = {
  scrollEase: 0.08,
  maxFPS: 60,
  introDelay: 1200,
  sectionOffset: 0.75,
  parallaxStrength: 0.15,
  bgSpeed: 0.0008
};

/* =========================================================
   UTILITIES
========================================================= */

const Utils = {
  lerp(a, b, n) {
    return (1 - n) * a + n * b;
  },
  clamp(v, min, max) {
    return Math.min(Math.max(v, min), max);
  },
  map(v, iMin, iMax, oMin, oMax) {
    return oMin + (oMax - oMin) * ((v - iMin) / (iMax - iMin));
  },
  isLowPower() {
    return (
      window.innerWidth < 768 ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4)
    );
  }
};

/* =========================================================
   GLOBAL STATE
========================================================= */

const State = {
  scroll: {
    current: 0,
    target: 0
  },
  mouse: {
    x: 0,
    y: 0
  },
  raf: {
    last: 0
  },
  flags: {
    smoothScroll: !Utils.isLowPower()
  }
};

/* =========================================================
   WEBGL-STYLE BACKGROUND (CANVAS SHADER ILLUSION)
========================================================= */

const BackgroundFX = (() => {
  let canvas, ctx, w, h, t = 0;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(
      w * 0.3 + Math.sin(t) * 120,
      h * 0.3 + Math.cos(t) * 120,
      0,
      w * 0.3,
      h * 0.3,
      w
    );

    g1.addColorStop(0, "rgba(108,123,255,0.25)");
    g1.addColorStop(1, "transparent");

    const g2 = ctx.createRadialGradient(
      w * 0.7 + Math.cos(t * 0.8) * 180,
      h * 0.6 + Math.sin(t * 0.8) * 180,
      0,
      w * 0.7,
      h * 0.6,
      w
    );

    g2.addColorStop(0, "rgba(90,100,220,0.18)");
    g2.addColorStop(1, "transparent");

    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    t += CONFIG.bgSpeed;
    requestAnimationFrame(draw);
  }

  function init() {
    if (Utils.isLowPower()) return;

    canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.zIndex = "-1";
    canvas.style.filter = "blur(40px)";
    document.body.appendChild(canvas);

    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  return { init };
})();

/* =========================================================
   INTRO EXIT
========================================================= */

const Intro = (() => {
  function init() {
    const intro = document.querySelector(".intro");
    if (!intro) return;

    setTimeout(() => {
      intro.animate(
        [
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: "scale(1.15)" }
        ],
        {
          duration: 1400,
          easing: "cubic-bezier(0.19,1,0.22,1)",
          fill: "forwards"
        }
      );
      setTimeout(() => intro.remove(), 1400);
    }, CONFIG.introDelay);
  }

  return { init };
})();

/* =========================================================
   SMOOTH SCROLL ENGINE (SEO-SAFE)
========================================================= */

const SmoothScroll = (() => {
  let content;

  function onScroll() {
    State.scroll.target = window.scrollY;
  }

  function update() {
    State.scroll.current = Utils.lerp(
      State.scroll.current,
      State.scroll.target,
      CONFIG.scrollEase
    );

    if (State.flags.smoothScroll) {
      content.style.transform =
        `translateY(${-State.scroll.current}px)`;
    }

    requestAnimationFrame(update);
  }

  function init() {
    content = document.querySelector("main");
    if (!content || !State.flags.smoothScroll) return;

    document.body.style.height =
      content.getBoundingClientRect().height + "px";

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  }

  return { init };
})();

/* =========================================================
   SECTION REVEALS
========================================================= */

const RevealEngine = (() => {
  const items = document.querySelectorAll(
    ".section, .work-card, .case"
  );

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.animate(
            [
              { opacity: 0, transform: "translateY(120px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            {
              duration: 1200,
              easing: "cubic-bezier(0.19,1,0.22,1)",
              fill: "forwards"
            }
          );
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: CONFIG.sectionOffset }
  );

  function init() {
    items.forEach(el => observer.observe(el));
  }

  return { init };
})();

/* =========================================================
   HERO PARALLAX
========================================================= */

const HeroParallax = (() => {
  const hero = document.querySelector(".hero");

  function onMove(e) {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    hero.style.transform = `
      rotateX(${y * -6}deg)
      rotateY(${x * 6}deg)
    `;
  }

  function init() {
    if (!hero || Utils.isLowPower()) return;
    window.addEventListener("mousemove", onMove);
  }

  return { init };
})();

/* =========================================================
   MICRO INTERACTIONS
========================================================= */

const MicroFX = (() => {
  function buttons() {
    document.querySelectorAll(".btn-primary, .btn-secondary")
      .forEach(btn => {
        btn.addEventListener("mouseenter", () => {
          btn.animate(
            [{ transform: "scale(1)" }, { transform: "scale(1.05)" }],
            { duration: 300, fill: "forwards" }
          );
        });

        btn.addEventListener("mouseleave", () => {
          btn.animate(
            [{ transform: "scale(1.05)" }, { transform: "scale(1)" }],
            { duration: 300, fill: "forwards" }
          );
        });
      });
  }

  function init() {
    buttons();
  }

  return { init };
})();

/* =========================================================
   SOCIAL RAIL HOVER
========================================================= */

const SocialRailFX = (() => {
  function init() {
    document.querySelectorAll(".social-rail a").forEach(link => {
      link.addEventListener("mouseenter", () => {
        link.animate(
          [{ transform: "translateX(0)" }, { transform: "translateX(12px)" }],
          { duration: 300, fill: "forwards" }
        );
      });

      link.addEventListener("mouseleave", () => {
        link.animate(
          [{ transform: "translateX(12px)" }, { transform: "translateX(0)" }],
          { duration: 300, fill: "forwards" }
        );
      });
    });
  }

  return { init };
})();

/* =========================================================
   PROGRESS BAR
========================================================= */

const ProgressBar = (() => {
  const bar = document.getElementById("progress");

  function update() {
    if (!bar) return;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (window.scrollY / h) * 100 + "%";
  }

  function init() {
    window.addEventListener("scroll", update, { passive: true });
  }

  return { init };
})();

/* =========================================================
   RAF LIMITER (PERFORMANCE)
========================================================= */

function rafLimiter(time) {
  if (time - State.raf.last < 1000 / CONFIG.maxFPS) {
    requestAnimationFrame(rafLimiter);
    return;
  }
  State.raf.last = time;
  requestAnimationFrame(rafLimiter);
}

/* =========================================================
   BOOTSTRAP
========================================================= */

window.addEventListener("load", () => {
  BackgroundFX.init();
  Intro.init();
  SmoothScroll.init();
  RevealEngine.init();
  HeroParallax.init();
  MicroFX.init();
  SocialRailFX.init();
  ProgressBar.init();
  requestAnimationFrame(rafLimiter);
});
document.querySelectorAll(".download-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    btn.classList.add("downloading");

    setTimeout(() => {
      btn.classList.remove("downloading");
    }, 1200);
  });
});
/* =====================================
   RESUME DOWNLOAD BUTTON LOGIC
===================================== */

document.addEventListener("DOMContentLoaded", () => {
  const downloadBtn = document.querySelector(".download-btn");

  if (!downloadBtn) return;

  downloadBtn.addEventListener("click", () => {
    // Visual loading state
    downloadBtn.classList.add("loading");

    // Simulate download feedback
    setTimeout(() => {
      downloadBtn.classList.remove("loading");
      downloadBtn.classList.add("success");

      const text = downloadBtn.querySelector(".btn-text");
      const icon = downloadBtn.querySelector(".btn-icon");

      if (text) text.textContent = "Downloaded";
      if (icon) icon.textContent = "✓";
    }, 1200);
  });
});
/* =====================================
   RESUME MODAL LOGIC
===================================== */

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("resumeModal");
  const openBtn = document.getElementById("previewResume");
  const closeBtn = document.querySelector(".resume-close");
  const overlay = document.querySelector(".resume-modal-overlay");

  if (!modal || !openBtn) return;

  openBtn.addEventListener("click", () => {
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  });

  [closeBtn, overlay].forEach(el => {
    el.addEventListener("click", () => {
      modal.classList.remove("active");
      document.body.style.overflow = "";
    });
  });
});
/* =====================================
   RESUME DOWNLOAD TRACKING
===================================== */

document.querySelectorAll(".download-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    console.log("Resume download clicked");

    // OPTIONAL: send to analytics later
    // navigator.sendBeacon("/track", "resume_download");
  });
});
/* =====================================
   DISABLE BG VIDEO ON MOBILE
===================================== */

document.addEventListener("DOMContentLoaded", () => {
  const video = document.querySelector(".bg-video");

  if (!video) return;

  if (window.innerWidth < 768) {
    video.remove();
  }
});
window.addEventListener("load", () => {
  document.body.classList.add("loaded");
});
document.addEventListener("DOMContentLoaded", () => {
  const video = document.querySelector(".bg-video");
  if (!video) return;

  video.muted = true;
  video.play().catch(err => {
    console.warn("Autoplay blocked:", err);
  });
});
document.addEventListener("DOMContentLoaded", () => {
  if (window.innerWidth < 768) {
    const moon = document.querySelector(".moon-bg");
    if (moon) moon.remove();
  }
});
document.addEventListener("DOMContentLoaded", () => {
  if (window.innerWidth < 768) {
    const moon = document.querySelector(".moon-wrapper");
    if (moon) moon.remove();
  }
});
/* =====================================
   MOON TOUCH / MOUSE INTERACTION
   (NON-DESTRUCTIVE)
===================================== */

document.addEventListener("DOMContentLoaded", () => {
  const moon = document.querySelector(".moon");
  if (!moon) return;

  const strength = 18; // keep this LOW (professional)

  function moveMoon(x, y) {
    moon.style.transform =
      `translate(${x}px, ${y}px)`;
  }

  // Desktop mouse
  window.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * strength;
    const y = (e.clientY / window.innerHeight - 0.5) * strength;
    moveMoon(x, y);
  });

  // Mobile touch
  window.addEventListener("touchmove", (e) => {
    if (!e.touches[0]) return;

    const touch = e.touches[0];
    const x = (touch.clientX / window.innerWidth - 0.5) * strength;
    const y = (touch.clientY / window.innerHeight - 0.5) * strength;
    moveMoon(x, y);
  }, { passive: true });
});
