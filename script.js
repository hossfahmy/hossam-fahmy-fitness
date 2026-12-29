// 1. AUTOMATIC SERVICE SELECTION

document.addEventListener("click", (event) => {
  const serviceLink = event.target.closest(".service-link[data-service]");

  if (!serviceLink) return;

  const serviceSelect = document.getElementById("service");

  if (serviceSelect) {
    serviceSelect.value = serviceLink.dataset.service;
  }
});

// 2. CONTACT FORM SUBMISSION

const assessmentForm = document.getElementById("assessment-form");

const formStatus = document.getElementById("form-status");

if (assessmentForm && formStatus) {
  const submitButton = assessmentForm.querySelector('button[type="submit"]');

  assessmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Reset previous feedback
    formStatus.textContent = "";
    formStatus.classList.remove("is-success", "is-error");

    // Prevent submission before Formspree is configured
    if (assessmentForm.action.includes("YOUR_FORM_ID")) {
      formStatus.textContent =
        "Online submission is not available yet. " +
        "Please email fahmyh@proton.me directly.";

      formStatus.classList.add("is-error");
      return;
    }

    // Disable the button while submitting
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
      const formData = new FormData(assessmentForm);

      const response = await fetch(assessmentForm.action, {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Form submission failed.");
      }

      // Successful submission
      formStatus.textContent =
        "Thank you! Your assessment request has been sent. " +
        "I'll be in touch soon.";

      formStatus.classList.add("is-success");

      assessmentForm.reset();
      const submittedEmailInput = assessmentForm.querySelector(
        'input[name="email"]',
      );

      if (submittedEmailInput) submittedEmailInput.setCustomValidity("");
    } catch (error) {
      // Submission failure
      formStatus.textContent =
        "Unable to send your request. Please try again " +
        "or email fahmyh@proton.me directly.";

      formStatus.classList.add("is-error");
    } finally {
      // Restore the submission button
      submitButton.disabled = false;
      submitButton.textContent = "Request Free Assessment";
    }
  });
}
// 3. EMAIL TYPO DETECTION

const emailInput = document.getElementById("email");

const emailCorrections = {
  "gmail.cm": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmai.com": "gmail.com",
  "hotmail.cm": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "hotmial.com": "hotmail.com",
  "outlook.cm": "outlook.com",
  "outlook.con": "outlook.com",
  "yahoo.cm": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "icloud.con": "icloud.com",
  "proton.con": "proton.com",
  "proton.m": "proton.me",
};

if (emailInput) {
  function validateEmailDomain() {
    const email = emailInput.value.trim();
    const [username, domain] = email.split("@");

    emailInput.setCustomValidity("");

    if (!domain) return;

    const normalizedDomain = domain.toLowerCase();

    const correction = Object.hasOwn(emailCorrections, normalizedDomain)
      ? emailCorrections[normalizedDomain]
      : null;

    if (correction) {
      emailInput.setCustomValidity(`Did you mean ${username}@${correction}?`);
    }
  }

  emailInput.addEventListener("input", validateEmailDomain);

  emailInput.addEventListener("blur", () => {
    validateEmailDomain();
    emailInput.reportValidity();
  });
}
// 4. AUTOMATIC COPYRIGHT YEAR

const currentYear = document.getElementById("current-year");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

// 5. MOBILE NAVIGATION

const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.getElementById("main-navigation");

if (menuToggle && mainNavigation) {
  function setMenuState(isOpen) {
    mainNavigation.classList.toggle("is-open", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );
  }

  // Open or close the menu
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    setMenuState(!isOpen);
  });

  // Close when a navigation link is selected
  mainNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuState(false);
    });
  });

  // Close using the Escape key
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menuToggle.getAttribute("aria-expanded") === "true"
    ) {
      setMenuState(false);
      menuToggle.focus();
    }
  });

  // Close when clicking outside the header
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-header")) {
      setMenuState(false);
    }
  });

  // Reset menu when switching to desktop
  const desktopBreakpoint = window.matchMedia("(min-width: 1101px)");

  desktopBreakpoint.addEventListener("change", (event) => {
    if (event.matches) {
      setMenuState(false);
    }
  });
}
/* =========================================
   6. MEDIA GALLERY AND MEDIA VIEWER
========================================= */

const mediaViewer = document.getElementById("media-viewer");
const mediaViewerContent = document.getElementById("media-viewer-content");
const mediaViewerClose = document.getElementById("media-viewer-close");

if (mediaViewer && mediaViewerContent && mediaViewerClose) {
  let activeMediaTrigger = null;

  // Open the media viewer
  function openMediaViewer(trigger) {
    if (mediaViewer.open) return;

    const source = trigger.dataset.src;
    const type = trigger.dataset.type;

    if (!source || !["video", "image"].includes(type)) return;

    activeMediaTrigger = trigger;
    mediaViewerContent.replaceChildren();

    let mediaElement;

    // Create a video player
    if (type === "video") {
      mediaElement = document.createElement("video");

      mediaElement.src = source;
      mediaElement.controls = true;
      mediaElement.playsInline = true;
      mediaElement.preload = "auto";
      mediaElement.autoplay = false;

      mediaElement.setAttribute(
        "aria-label",
        trigger.getAttribute("aria-label") || "Video player",
      );
    }

    // Create an enlarged photograph
    if (type === "image") {
      mediaElement = document.createElement("img");

      mediaElement.src = source;
      mediaElement.alt =
        trigger.querySelector("img")?.alt || "Gallery photograph";
    }

    mediaViewerContent.appendChild(mediaElement);

    mediaViewer.showModal();
    document.body.classList.add("media-viewer-open");

    // Play video after the visitor explicitly clicks it
    if (type === "video") {
      mediaElement.play().catch(() => {
        // Manual playback remains available if blocked
      });
    }
  }

  // Listen for gallery and client media clicks
  document.querySelectorAll(".media-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openMediaViewer(trigger);
    });
  });

  // Close using the close button
  mediaViewerClose.addEventListener("click", () => {
    mediaViewer.close();
  });

  // Close when clicking outside the displayed media
  mediaViewer.addEventListener("click", (event) => {
    if (!event.target.closest("video, img, button")) {
      mediaViewer.close();
    }
  });

  // Clean up after closing, including Escape key closure
  mediaViewer.addEventListener("close", () => {
    const activeVideo = mediaViewerContent.querySelector("video");

    if (activeVideo) {
      activeVideo.pause();
      activeVideo.removeAttribute("src");
      activeVideo.load();
    }

    mediaViewerContent.replaceChildren();
    document.body.classList.remove("media-viewer-open");

    // Restore keyboard focus
    if (activeMediaTrigger) {
      activeMediaTrigger.focus({ preventScroll: true });
      activeMediaTrigger = null;
    }
  });
}
/* =========================================
   7. LAZY LOADING VIDEO PREVIEWS
========================================= */

const lazyVideos = document.querySelectorAll("video[data-src]");

function loadVideoPreview(video) {
  video.preload = "metadata";
  video.src = video.dataset.src;
  video.removeAttribute("data-src");
  video.load();
}

if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadVideoPreview(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "400px 0px",
      threshold: 0,
    },
  );

  lazyVideos.forEach((video) => {
    videoObserver.observe(video);
  });
} else {
  lazyVideos.forEach(loadVideoPreview);
}
