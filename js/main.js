document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const filterButtons = document.querySelectorAll(".filter-pill");
  const galleryItems = document.querySelectorAll(".gallery-item");

  // Filtros de galería con transición suave
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((btn) => btn.classList.remove("is-active"));
      button.classList.add("is-active");

      galleryItems.forEach((item) => {
        const itemCategory = item.dataset.category;
        const shouldShow = selectedFilter === "all" || itemCategory === selectedFilter;

        if (shouldShow) {
          item.classList.remove("is-hidden");
          if (!prefersReducedMotion) {
            item.classList.add("is-entering");
            requestAnimationFrame(() => {
              requestAnimationFrame(() => item.classList.remove("is-entering"));
            });
          }
        } else {
          item.classList.add("is-hidden");
        }
      });
    });
  });

  // Visor ampliado (<dialog>) para fotos de la galería
  const lightbox = document.getElementById("gallery-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;

  if (lightbox && lightboxImg && lightboxCaption) {
    galleryItems.forEach((item) => {
      item.addEventListener("click", () => {
        const img = item.querySelector("img");
        if (!img) return;
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = img.alt;
        lightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", () => lightbox.close());
    }

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }

  // Scroll suave hacia arriba
  const scrollTopTriggers = document.querySelectorAll(".scroll-top-trigger");

  scrollTopTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      if (window.location.hash) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  // Menú de navegación móvil
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav-drawer");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Header compacto con sombra al hacer scroll
  const siteHeader = document.querySelector(".site-header");
  if (siteHeader) {
    const onScroll = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Revelado progresivo al entrar en pantalla
  const revealTargets = document.querySelectorAll(
    ".section-header, .highlights-list, .modality-card, .amenity-card, .testimonial-card, .location-info, .location-map, .rule-card, .cta-banner"
  );

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-revealed"));
  } else {
    revealTargets.forEach((el, index) => {
      el.setAttribute("data-reveal", "");
      el.style.transitionDelay = `${(index % 3) * 70}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealTargets.forEach((el) => observer.observe(el));
  }
});

// Registrar clics en botones de llamada y WhatsApp en GA4
document.querySelectorAll('a[href^="tel:"]').forEach((enlace) => {
  enlace.addEventListener("click", () => {
    if (typeof gtag === "function") {
      gtag("event", "click_llamar", {
        categoria_contacto: "contacto",
        etiqueta_boton: enlace.textContent.trim() || "Llama ya",
      });
    }
  });
});

document.querySelectorAll('a[href*="wa.me"]').forEach((enlace) => {
  enlace.addEventListener("click", () => {
    if (typeof gtag === "function") {
      gtag("event", "click_whatsapp", {
        categoria_contacto: "contacto",
        etiqueta_boton: enlace.textContent.trim() || "WhatsApp",
      });
    }
  });
});