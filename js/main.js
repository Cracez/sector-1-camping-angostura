document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Filtros de galería con delegación, aria-pressed y balance de grilla
  const filterGroup = document.querySelector(".gallery-filters");
  const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
  const galleryGrid = document.querySelector(".gallery-grid");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const galleryStatus = document.getElementById("gallery-status");

  if (filterGroup && galleryGrid) {
    filterGroup.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-pill");
      if (!button) return;

      const selectedFilter = button.dataset.filter;
      const filterLabel = button.textContent.replace(/\s+/g, " ").trim();

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      galleryGrid.classList.toggle("is-filtered", selectedFilter !== "all");

      let visibleCount = 0;
      galleryItems.forEach((item) => {
        const shouldShow = selectedFilter === "all" || item.dataset.category === selectedFilter;

        if (shouldShow) {
          visibleCount += 1;
          item.classList.remove("is-hidden");
          item.classList.add("is-revealed");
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

      if (galleryStatus) {
        galleryStatus.textContent =
          selectedFilter === "all"
            ? `Mostrando las ${visibleCount} fotos de la galería.`
            : `Mostrando ${visibleCount} ${visibleCount === 1 ? "foto" : "fotos"} en ${filterLabel}.`;
      }
    });
  }

  // 2. Visor ampliado (<dialog>) con navegación Anterior/Siguiente y teclado
  const lightbox = document.getElementById("gallery-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  if (lightbox && lightboxImg && lightboxCaption && galleryGrid) {
    let visibleImages = [];
    let currentIndex = 0;

    const getVisibleImages = () =>
      galleryItems
        .filter((item) => !item.classList.contains("is-hidden"))
        .map((item) => item.querySelector("img"))
        .filter(Boolean);

    const renderLightboxImage = (index) => {
      if (!visibleImages.length) return;
      currentIndex = (index + visibleImages.length) % visibleImages.length;
      const img = visibleImages[currentIndex];
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.alt;

      if (lightboxCounter) {
        lightboxCounter.textContent = `${currentIndex + 1} / ${visibleImages.length}`;
      }

      const hasMultiple = visibleImages.length > 1;
      if (lightboxPrev) lightboxPrev.hidden = !hasMultiple;
      if (lightboxNext) lightboxNext.hidden = !hasMultiple;
    };

    galleryGrid.addEventListener("click", (event) => {
      const trigger = event.target.closest(".gallery-trigger");
      if (!trigger) return;

      const img = trigger.querySelector("img");
      if (!img) return;

      visibleImages = getVisibleImages();
      const clickedIndex = visibleImages.indexOf(img);
      renderLightboxImage(clickedIndex >= 0 ? clickedIndex : 0);
      document.body.classList.add("is-modal-open");
      lightbox.showModal();
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", () => renderLightboxImage(currentIndex - 1));
    }

    if (lightboxNext) {
      lightboxNext.addEventListener("click", () => renderLightboxImage(currentIndex + 1));
    }

    if (lightboxClose) {
      lightboxClose.addEventListener("click", () => lightbox.close());
    }

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });

    lightbox.addEventListener("keydown", (event) => {
      if (visibleImages.length <= 1) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderLightboxImage(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderLightboxImage(currentIndex + 1);
      }
    });

    lightbox.addEventListener("close", () => {
      document.body.classList.remove("is-modal-open");
      lightboxImg.removeAttribute("src");
      lightboxImg.alt = "";
      lightboxCaption.textContent = "";
      if (lightboxCounter) lightboxCounter.textContent = "";
    });
  }

  // 3. Scroll suave hacia arriba
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".scroll-top-trigger");
    if (!trigger) return;

    event.preventDefault();
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });

  // 4. Menú de navegación móvil (con Escape, clic externo y cambio de viewport)
  const siteHeader = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav-drawer");

  if (menuToggle && mobileNav) {
    const setMenuOpen = (isOpen, { restoreFocus = false } = {}) => {
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú de secciones" : "Abrir menú de secciones");
      mobileNav.hidden = !isOpen;
      if (!isOpen && restoreFocus) {
        menuToggle.focus();
      }
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isExpanded);
    });

    mobileNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false, { restoreFocus: true });
      }
    });

    document.addEventListener("click", (event) => {
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        siteHeader &&
        !siteHeader.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    const desktopMedia = window.matchMedia("(min-width: 961px)");
    const handleViewportChange = (event) => {
      if (event.matches && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
      }
    };

    if (typeof desktopMedia.addEventListener === "function") {
      desktopMedia.addEventListener("change", handleViewportChange);
    } else if (typeof desktopMedia.addListener === "function") {
      desktopMedia.addListener(handleViewportChange);
    }
  }

  // 5. Header con sombra al hacer scroll (sin escrituras redundantes en DOM)
  if (siteHeader) {
    let wasScrolled = null;
    const onScroll = () => {
      const isScrolled = window.scrollY > 24;
      if (isScrolled !== wasScrolled) {
        siteHeader.classList.toggle("is-scrolled", isScrolled);
        wasScrolled = isScrolled;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // 6. Indicador de sección activa en la navegación principal
  const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === activeId);
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );

    observedSections.forEach((section) => navObserver.observe(section));
  }

  // 7. Revelado progresivo al entrar en pantalla (sin heredar delay en hover)
  const revealTargets = document.querySelectorAll(
    ".section-header, .modality-card, .amenity-item, .testimonial-card, .testimonials-footer, .location-info, .location-map, .rule-item, .cta-banner"
  );

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const cardSelector = ".modality-card, .testimonial-card, .amenity-item, .rule-item";
    revealTargets.forEach((el) => {
      el.setAttribute("data-reveal", "");
      if (el.matches(cardSelector) && el.parentElement) {
        const siblingIndex = Array.from(el.parentElement.children).indexOf(el);
        if (siblingIndex > 0) {
          el.style.transitionDelay = `${(siblingIndex % 3) * 70}ms`;
        }
      }
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          target.classList.add("is-revealed");
          target.addEventListener(
            "transitionend",
            () => {
              target.style.transitionDelay = "";
            },
            { once: true }
          );
          revealObserver.unobserve(target);
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px 40px 0px" }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // 7b. Cortina editorial fotográfica (clip-path + contra-escala GPU bajo el pliegue)
  const curtainTargets = document.querySelectorAll(".card-media, .gallery-item");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    curtainTargets.forEach((el) => el.classList.add("is-revealed"));
  } else {
    curtainTargets.forEach((el) => {
      el.setAttribute("data-curtain", "");
    });

    const curtainObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          curtainObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px 40px 0px" }
    );

    curtainTargets.forEach((el) => curtainObserver.observe(el));
  }

  // 7c. Parallax leve en scroll sobre la imagen del Hero (solo escritorio)
  const heroStage = document.querySelector(".hero-stage");
  const heroBgImg = document.querySelector(".hero-bg-img");

  if (heroStage && heroBgImg && !prefersReducedMotion) {
    const heroDesktopMedia = window.matchMedia("(min-width: 961px) and (pointer: fine)");
    let heroTicking = false;

    const updateHeroParallax = () => {
      heroTicking = false;
      if (!heroDesktopMedia.matches) {
        heroBgImg.style.setProperty("--hero-parallax", "0px");
        return;
      }
      if (window.scrollY <= heroStage.offsetHeight) {
        const offset = Math.min(window.scrollY * 0.14, 48);
        heroBgImg.style.setProperty("--hero-parallax", `${offset.toFixed(1)}px`);
      }
    };

    const onHeroScroll = () => {
      if (!heroTicking && heroDesktopMedia.matches) {
        heroTicking = true;
        requestAnimationFrame(updateHeroParallax);
      }
    };

    updateHeroParallax();
    window.addEventListener("scroll", onHeroScroll, { passive: true });

    if (typeof heroDesktopMedia.addEventListener === "function") {
      heroDesktopMedia.addEventListener("change", updateHeroParallax);
    } else if (typeof heroDesktopMedia.addListener === "function") {
      heroDesktopMedia.addListener(updateHeroParallax);
    }
  }

  // 8. Registrar clics en botones de llamada y WhatsApp en GA4 (delegado)
  document.addEventListener("click", (event) => {
    const contactLink = event.target.closest('a[href^="tel:"], a[href*="wa.me"]');
    if (!contactLink || typeof gtag !== "function") return;

    const isPhone = contactLink.getAttribute("href").startsWith("tel:");
    gtag("event", isPhone ? "click_llamar" : "click_whatsapp", {
      categoria_contacto: "contacto",
      etiqueta_boton: contactLink.textContent.trim() || (isPhone ? "Llama ya" : "WhatsApp"),
    });
  });

  // 9. Botón para copiar número telefónico en escritorio
  document.addEventListener("click", (event) => {
    const copyBtn = event.target.closest(".copy-phone-btn");
    if (!copyBtn) return;

    const rawPhone = copyBtn.dataset.copyPhone || "+56985823822";
    const originalLabel = copyBtn.dataset.originalLabel || copyBtn.textContent.trim();
    copyBtn.dataset.originalLabel = originalLabel;

    const showCopiedFeedback = () => {
      copyBtn.textContent = "¡Copiado!";
      copyBtn.classList.add("is-copied");
      clearTimeout(copyBtn._copyTimer);
      copyBtn._copyTimer = setTimeout(() => {
        copyBtn.textContent = originalLabel;
        copyBtn.classList.remove("is-copied");
      }, 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(rawPhone).then(showCopiedFeedback).catch(() => {});
    }
  });
});
