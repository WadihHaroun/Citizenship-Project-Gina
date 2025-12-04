document.addEventListener("DOMContentLoaded", () => {
  // ================= NAV ACTIVE LINK + SMOOTH SCROLL =================
  const navLinks = document.querySelectorAll(".nav-link[href^='#']");
  const sections = Array.from(navLinks)
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function setActiveLink() {
    const scrollY = window.pageYOffset;
    let currentId = null;

    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      const offsetTop = rect.top + scrollY - 140; // account for sticky header
      if (scrollY >= offsetTop) {
        currentId = "#" + section.id;
      }
    });

    navLinks.forEach(link => {
      if (link.getAttribute("href") === currentId) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  navLinks.forEach(link => {
    link.addEventListener("click", e => {
      const targetId = link.getAttribute("href");
      if (!targetId || !targetId.startsWith("#")) return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: y, behavior: "smooth" });
    });
  });

  window.addEventListener("scroll", setActiveLink);
  setActiveLink();

  // ================= SCROLL REVEAL =================
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("is-visible"));
  }

  // ================= GENERIC HORIZONTAL SLIDERS (food, culture, art) =================
  const sliderButtons = document.querySelectorAll(".slider-btn");

  sliderButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const sliderName = btn.getAttribute("data-slider");
      const direction = btn.getAttribute("data-dir") === "next" ? 1 : -1;
      const track = document.querySelector(`[data-slider-track="${sliderName}"]`);
      if (!track) return;

      const firstCard = track.querySelector(".slide-card");
      const cardWidth = firstCard
        ? firstCard.getBoundingClientRect().width + 16
        : track.clientWidth;

      track.scrollBy({
        left: direction * cardWidth,
        behavior: "smooth"
      });
    });
  });

  // ================= PLACES FILTER =================
  const filterButtons = document.querySelectorAll(".filter-btn");
  const placeCards = document.querySelectorAll(".place-card");

  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      placeCards.forEach(card => {
        const category = card.getAttribute("data-category") || "";
        if (filter === "all" || category.includes(filter)) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // ================= MOBILE NAV TOGGLE =================
  const navToggle = document.querySelector(".nav-toggle");
  const navList = document.querySelector(".nav-list");

  if (navToggle && navList) {
    navToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
          navList.classList.remove("open");
          navToggle.classList.remove("open");
          navToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // ================= BACK TO TOP =================
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  
  // ================= IMAGE LIGHTBOX (ART + CELEBS) =================
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");

  if (lightbox && lightboxImg) {
    // Collect all zoomable images (art sliders + celebrity portraits)
    const zoomableImages = Array.from(
      document.querySelectorAll("img.zoomable, img.celeb-image")
    );
    let currentZoomIndex = -1;

    const showZoomImage = (index) => {
      if (index < 0 || index >= zoomableImages.length) return;
      currentZoomIndex = index;
      const img = zoomableImages[currentZoomIndex];
      lightboxImg.src = img.src;
      lightbox.classList.add("open");
    };

    zoomableImages.forEach((img, index) => {
      img.style.cursor = "zoom-in";
      img.addEventListener("click", () => {
        showZoomImage(index);
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      lightboxImg.src = "";
      currentZoomIndex = -1;
    };

    const closeBtn = lightbox.querySelector(".close-lightbox");
    if (closeBtn) {
      closeBtn.addEventListener("click", closeLightbox);
    }

    // Close when clicking the dark backdrop outside the image
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // Keyboard navigation: Esc to close, arrows to move between images
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;

      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        const nextIndex = (currentZoomIndex + 1) % zoomableImages.length;
        showZoomImage(nextIndex);
      } else if (e.key === "ArrowLeft") {
        const prevIndex =
          (currentZoomIndex - 1 + zoomableImages.length) % zoomableImages.length;
        showZoomImage(prevIndex);
      }
    });
  }

// ================= VIDEO MODAL (DOCUMENTARIES) =================
  const videoModal = document.getElementById("videoModal");
  const videoPlayer = document.getElementById("videoPlayer");

  if (videoModal && videoPlayer) {
    const videoCards = document.querySelectorAll(".video-card");

    videoCards.forEach(card => {
      const inlineVideo = card.querySelector("video");
      if (!inlineVideo) return;

      card.style.cursor = "pointer";

      card.addEventListener("click", () => {
        const src = inlineVideo.getAttribute("src");
        if (!src) return;

        videoPlayer.src = src;
        videoModal.classList.add("open");
        videoPlayer.currentTime = 0;
        videoPlayer.play().catch(() => {});
      });
    });

    const closeVideoModal = () => {
      videoModal.classList.remove("open");
      videoPlayer.pause();
      videoPlayer.removeAttribute("src");
      videoPlayer.load();
    };

    const closeVideoBtn = videoModal.querySelector(".close-video");
    if (closeVideoBtn) {
      closeVideoBtn.addEventListener("click", closeVideoModal);
    }

    videoModal.addEventListener("click", e => {
      if (e.target === videoModal) {
        closeVideoModal();
      }
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && videoModal.classList.contains("open")) {
        closeVideoModal();
      }
    });
  }
});
