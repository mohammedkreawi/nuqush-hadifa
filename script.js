/* ==========================================================================
   Nuqush Hadifa Contracting & Real Estate Investment
   Vanilla JavaScript: Accessible Navigation, Filtering, Counters & Form Validation
   ========================================================================== */

(() => {
  "use strict";

  const WHATSAPP_NUMBER = "218920005010";

  /* --------------------------------------------------------------------------
     1. Mobile Hamburger Navigation
     -------------------------------------------------------------------------- */
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navMobileCta = document.querySelector(".nav-mobile-cta");

  function setMenuState(isOpen) {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "إغلاق القائمة" : "فتح القائمة");
    primaryNav.classList.toggle("is-open", isOpen);
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!currentlyOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    if (navMobileCta) {
      navMobileCta.addEventListener("click", () => setMenuState(false));
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        target instanceof Node &&
        !primaryNav.contains(target) &&
        !menuToggle.contains(target)
      ) {
        setMenuState(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 992) {
        setMenuState(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     2. Active Navigation Link Highlighting on Scroll
     -------------------------------------------------------------------------- */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            link.classList.toggle("is-active", href === `#${activeId}`);
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* --------------------------------------------------------------------------
     3. Stat Counter Animation (Respects prefers-reduced-motion)
     -------------------------------------------------------------------------- */
  const statElements = Array.from(document.querySelectorAll("[data-count-target]"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateCounter(el) {
    const target = Number.parseInt(el.getAttribute("data-count-target") || "0", 10);
    const prefix = el.getAttribute("data-count-prefix") || "";
    const suffix = el.getAttribute("data-count-suffix") || "";

    if (prefersReducedMotion || Number.isNaN(target) || target <= 0) {
      el.textContent = `${prefix}${target}${suffix}`;
      return;
    }

    const duration = 900;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && statElements.length > 0 && !prefersReducedMotion) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    statElements.forEach((el) => statsObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     4. Project Category Filtering & Direct Project Inquiry
     -------------------------------------------------------------------------- */
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedFilter = tab.getAttribute("data-filter") || "all";

      filterTabs.forEach((btn) => {
        const isSelected = btn === tab;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-selected", String(isSelected));
      });

      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const visible = selectedFilter === "all" || category === selectedFilter;
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  const projectInquiryButtons = Array.from(document.querySelectorAll(".project-inquiry-btn"));
  const projectTypeSelect = document.getElementById("project-type");
  const fullNameInput = document.getElementById("full-name");
  const contactSection = document.getElementById("contact");

  projectInquiryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const desiredType = button.getAttribute("data-project-type");
      if (projectTypeSelect instanceof HTMLSelectElement && desiredType) {
        projectTypeSelect.value = desiredType;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
      if (fullNameInput instanceof HTMLInputElement) {
        window.setTimeout(() => fullNameInput.focus(), prefersReducedMotion ? 0 : 400);
      }
    });
  });

  /* --------------------------------------------------------------------------
     5. Resilient Image Fallback Handling (Zero Inline Handlers)
     -------------------------------------------------------------------------- */
  const projectImages = Array.from(document.querySelectorAll(".project-img"));
  projectImages.forEach((img) => {
    img.addEventListener("error", () => {
      const wrapper = img.closest(".project-media");
      if (wrapper) {
        wrapper.classList.add("is-fallback");
      }
    });
  });

  /* --------------------------------------------------------------------------
     6. Contact Form Input Sanitization & Validation
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById("contact-form");
  const phoneInput = document.getElementById("phone-number");
  const detailsInput = document.getElementById("project-details");

  const nameError = document.getElementById("full-name-error");
  const phoneError = document.getElementById("phone-number-error");
  const typeError = document.getElementById("project-type-error");
  const detailsError = document.getElementById("project-details-error");

  const confirmationBox = document.getElementById("form-confirmation");
  const confirmationSummary = document.getElementById("confirmation-summary");
  const confirmationWhatsappLink = document.getElementById("confirmation-whatsapp-link");
  const resetFormButton = document.getElementById("reset-form-btn");

  /**
   * Strips potentially dangerous characters/tags and normalizes whitespace
   * to prevent HTML/script injection on client rendering.
   */
  function sanitizeInput(rawValue) {
    return String(rawValue)
      .replace(/[<>`"'\\]/g, "")
      .replace(/javascript:/gi, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Normalizes Eastern Arabic numerals to Western digits for phone validation.
   */
  function normalizeDigits(value) {
    const arabicZero = "٠".charCodeAt(0);
    return value.replace(/[٠-٩]/g, (char) => String(char.charCodeAt(0) - arabicZero));
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  function validateForm() {
    let isValid = true;
    let firstInvalidField = null;

    if (
      !(fullNameInput instanceof HTMLInputElement) ||
      !(phoneInput instanceof HTMLInputElement) ||
      !(projectTypeSelect instanceof HTMLSelectElement) ||
      !(detailsInput instanceof HTMLTextAreaElement)
    ) {
      return { isValid: false, data: null };
    }

    const cleanName = sanitizeInput(fullNameInput.value);
    const cleanPhoneRaw = sanitizeInput(normalizeDigits(phoneInput.value));
    const digitsOnlyPhone = cleanPhoneRaw.replace(/[^\d+]/g, "");
    const cleanType = sanitizeInput(projectTypeSelect.value);
    const cleanDetails = sanitizeInput(detailsInput.value);

    // Full Name Validation
    if (cleanName.length < 3) {
      setFieldError(fullNameInput, nameError, "يرجى إدخال الاسم الكامل (3 أحرف على الأقل).");
      isValid = false;
      firstInvalidField = firstInvalidField || fullNameInput;
    } else {
      setFieldError(fullNameInput, nameError, "");
    }

    // Libyan / International Phone Validation (9 to 14 digits)
    const phonePattern = /^(?:\+?218|0)?9[1-6]\d{7}$|^\+?\d{9,14}$/;
    if (!phonePattern.test(digitsOnlyPhone)) {
      setFieldError(
        phoneInput,
        phoneError,
        "يرجى إدخال رقم هاتف ليبي صحيح (مثال: 0920005010)."
      );
      isValid = false;
      firstInvalidField = firstInvalidField || phoneInput;
    } else {
      setFieldError(phoneInput, phoneError, "");
    }

    // Project Type Validation
    if (!cleanType) {
      setFieldError(projectTypeSelect, typeError, "يرجى اختيار نوع المشروع المطلوب.");
      isValid = false;
      firstInvalidField = firstInvalidField || projectTypeSelect;
    } else {
      setFieldError(projectTypeSelect, typeError, "");
    }

    // Project Details Validation
    if (cleanDetails.length < 10) {
      setFieldError(
        detailsInput,
        detailsError,
        "يرجى كتابة نبذة مختصرة عن المشروع (10 أحرف على الأقل)."
      );
      isValid = false;
      firstInvalidField = firstInvalidField || detailsInput;
    } else {
      setFieldError(detailsInput, detailsError, "");
    }

    if (!isValid && firstInvalidField) {
      firstInvalidField.focus();
    }

    return {
      isValid,
      data: {
        fullName: cleanName,
        phoneNumber: digitsOnlyPhone,
        projectType: cleanType,
        projectDetails: cleanDetails,
      },
    };
  }

  if (contactForm instanceof HTMLFormElement) {
    // Clear field errors live as the user edits
    [
      [fullNameInput, nameError],
      [phoneInput, phoneError],
      [projectTypeSelect, typeError],
      [detailsInput, detailsError],
    ].forEach(([field, errEl]) => {
      if (field) {
        field.addEventListener("input", () => setFieldError(field, errEl, ""));
        field.addEventListener("change", () => setFieldError(field, errEl, ""));
      }
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const { isValid, data } = validateForm();
      if (!isValid || !data) return;

      if (confirmationSummary) {
        confirmationSummary.textContent = `شكراً لك يا ${data.fullName}. تم تسجيل طلبك الخاص بـ (${data.projectType}) بنجاح، وسيتواصل معك فريقنا عبر الرقم ${data.phoneNumber} في أقرب وقت.`;
      }

      if (confirmationWhatsappLink instanceof HTMLAnchorElement) {
        const message = [
          "السلام عليكم شركة نقوش هادفة،",
          `الاسم: ${data.fullName}`,
          `رقم الهاتف: ${data.phoneNumber}`,
          `نوع المشروع: ${data.projectType}`,
          `التفاصيل: ${data.projectDetails}`,
        ].join("\n");
        confirmationWhatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          message
        )}`;
      }

      if (confirmationBox) {
        confirmationBox.hidden = false;
      }

      contactForm.reset();
    });
  }

  if (resetFormButton && confirmationBox) {
    resetFormButton.addEventListener("click", () => {
      confirmationBox.hidden = true;
      if (fullNameInput instanceof HTMLInputElement) {
        fullNameInput.focus();
      }
    });
  }
})();
