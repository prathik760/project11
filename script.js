/* ============================================
   MODAL FUNCTIONS
============================================ */

function openModal() {
  document.getElementById("catalogueModal").style.display = "flex";
}

function closeModal() {
  document.getElementById("catalogueModal").style.display = "none";
}

function openQuoteModal() {
  document.getElementById("quoteModal").style.display = "flex";
}

function closeQuoteModal() {
  document.getElementById("quoteModal").style.display = "none";
}

/* ============================================
   STICKY HEADER (APPEARS AFTER FIRST FOLD)
============================================ */

(function () {
  const body = document.body;
  const scrollHeader = document.getElementById("scrollHeader");
  let foldThreshold = Math.max(window.innerHeight - 80, 300);
  let lastScrollY = window.scrollY || 0;
  let ticking = false;

  function applyStickyState() {
    const scrollY = window.scrollY || window.pageYOffset;
    let shouldShow = false;

    if (scrollY > foldThreshold) {
      shouldShow = scrollY > lastScrollY;
    }

    body.classList.toggle("scrolled-past-fold", shouldShow);
    if (scrollHeader) {
      scrollHeader.setAttribute("aria-hidden", shouldShow ? "false" : "true");
    }

    lastScrollY = scrollY;
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(applyStickyState);
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    foldThreshold = Math.max(window.innerHeight - 80, 300);
    applyStickyState();
  });

  applyStickyState();
})();

/* ============================================
   HERO CAROUSEL + ZOOM
============================================ */

(function () {
  const img = document.getElementById("productImage");
  const lens = document.getElementById("zoomLens");
  const result = document.getElementById("zoomResult");
  const container = document.getElementById("zoomContainer");
  const thumbs = Array.from(document.querySelectorAll(".thumb"));
  const prevBtn = document.getElementById("carouselPrev");
  const nextBtn = document.getElementById("carouselNext");

  if (!img || !lens || !result || !container || thumbs.length === 0) return;

  const ZOOM = 2.5;
  const LENS_W = 120;
  const LENS_H = 120;

  let currentIndex = Math.max(
    thumbs.findIndex((thumb) => thumb.classList.contains("active")),
    0
  );
  let isMainHovering = false;

  const images = thumbs.map((thumb) => {
    const source = thumb.dataset.image || thumb.querySelector("img")?.src || "";
    thumb.dataset.image = source;
    return source;
  });

  function canUseZoom() {
    return (
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      window.innerWidth > 992
    );
  }

  function positionResult() {
    const imgRect = img.getBoundingClientRect();
    const gap = 20;

    result.style.position = "fixed";
    result.style.top = `${imgRect.top}px`;
    result.style.width = `${imgRect.width}px`;
    result.style.height = `${imgRect.height}px`;

    const preferredLeft = imgRect.right + gap;
    const maxRight = preferredLeft + imgRect.width;

    if (maxRight > window.innerWidth - 16) {
      result.style.left = `${Math.max(16, imgRect.left - imgRect.width - gap)}px`;
    } else {
      result.style.left = `${preferredLeft}px`;
    }
  }

  function syncResultBackground(src) {
    result.style.backgroundImage = `url('${src}')`;
    result.style.backgroundRepeat = "no-repeat";
  }

  function showResult() {
    if (!canUseZoom()) return;
    positionResult();
    result.style.display = "block";
  }

  function hideZoomElements() {
    lens.style.display = "none";
    result.style.display = "none";
    isMainHovering = false;
  }

  function setActiveImage(index) {
    currentIndex = (index + images.length) % images.length;
    const nextSrc = images[currentIndex];

    if (!nextSrc) return;

    thumbs.forEach((thumb, i) => {
      thumb.classList.toggle("active", i === currentIndex);
      thumb.setAttribute("aria-current", i === currentIndex ? "true" : "false");
    });

    img.style.opacity = "0.2";

    const preload = new Image();
    preload.onload = () => {
      img.src = nextSrc;
      img.style.opacity = "1";
      syncResultBackground(nextSrc);
    };
    preload.src = nextSrc;
  }

  function moveLens(e) {
    if (!canUseZoom()) return;

    const rect = img.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    x = Math.min(Math.max(x - LENS_W / 2, 0), rect.width - LENS_W);
    y = Math.min(Math.max(y - LENS_H / 2, 0), rect.height - LENS_H);

    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;

    const natW = img.naturalWidth || rect.width;
    const natH = img.naturalHeight || rect.height;
    const bgW = natW * ZOOM;
    const bgH = natH * ZOOM;

    const ratioX = (x + LENS_W / 2) / rect.width;
    const ratioY = (y + LENS_H / 2) / rect.height;

    const panelW = result.offsetWidth;
    const panelH = result.offsetHeight;
    const bgX = ratioX * bgW - panelW / 2;
    const bgY = ratioY * bgH - panelH / 2;

    result.style.backgroundSize = `${bgW}px ${bgH}px`;
    result.style.backgroundPosition = `-${bgX}px -${bgY}px`;
  }

  function previewThumb(thumb) {
    if (!canUseZoom()) return;

    const src = thumb.dataset.image;
    if (!src) return;

    syncResultBackground(src);
    showResult();
    lens.style.display = "none";

    result.style.backgroundSize = `${img.offsetWidth * ZOOM}px ${img.offsetHeight * ZOOM}px`;
    result.style.backgroundPosition = "center";
  }

  function hideThumbPreview() {
    if (isMainHovering) return;
    result.style.display = "none";
  }

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener("click", () => setActiveImage(index));
    thumb.addEventListener("mouseenter", () => previewThumb(thumb));
    thumb.addEventListener("mouseleave", hideThumbPreview);
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => setActiveImage(currentIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => setActiveImage(currentIndex + 1));
  }

  container.addEventListener("mouseenter", () => {
    if (!canUseZoom()) return;

    isMainHovering = true;
    syncResultBackground(img.src);
    lens.style.display = "block";
    showResult();
  });

  container.addEventListener("mouseleave", () => {
    hideZoomElements();
  });

  container.addEventListener("mousemove", moveLens);

  window.addEventListener("resize", () => {
    if (result.style.display === "block" && canUseZoom()) {
      positionResult();
    }
  });

  setActiveImage(currentIndex);
})();

/* ============================================
   FAQ ACCORDION
============================================ */

document.querySelectorAll(".faq-question").forEach((q) => {
  q.addEventListener("click", () => {
    const item = q.parentElement;
    const isOpen = item.classList.contains("active");

    document.querySelectorAll(".faq-item").forEach((i) => {
      i.classList.remove("active");
      i.querySelector(".faq-icon").textContent = "⌄";
    });

    if (!isOpen) {
      item.classList.add("active");
      q.querySelector(".faq-icon").textContent = "⌃";
    }
  });
});

/* ============================================
   INDUSTRY SLIDER ARROWS
============================================ */

const slider = document.getElementById("industrySlider");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

if (slider && prevBtn && nextBtn) {
  prevBtn.addEventListener("click", () =>
    slider.scrollBy({ left: -320, behavior: "smooth" })
  );
  nextBtn.addEventListener("click", () =>
    slider.scrollBy({ left: 320, behavior: "smooth" })
  );
}

/* ============================================
   PROCESS TABS
============================================ */

document.querySelectorAll(".process-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".process-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
  });
});

/* ============================================
   TESTIMONIAL CAROUSEL
============================================ */

(function () {
  const carousel = document.getElementById("testimonialCarousel");
  const leftBtn = document.querySelector(".testimonial-arrow.left");
  const rightBtn = document.querySelector(".testimonial-arrow.right");

  if (!carousel || !leftBtn || !rightBtn) return;

  let index = 0;
  const cards = carousel.querySelectorAll(".testimonial-card");

  function maxIndex() {
    return Math.max(cards.length - 1, 0);
  }

  function update() {
    if (window.innerWidth <= 768) {
      carousel.style.transform = "none";
      return;
    }

    const cardW = cards[0].offsetWidth + 30;
    index = Math.min(index, maxIndex());
    carousel.style.transform = `translateX(-${index * cardW}px)`;
  }

  rightBtn.addEventListener("click", () => {
    if (index < maxIndex()) {
      index += 1;
      update();
    }
  });

  leftBtn.addEventListener("click", () => {
    if (index > 0) {
      index -= 1;
      update();
    }
  });

  window.addEventListener("resize", update);
  update();
})();
