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

    const correction = emailCorrections[domain.toLowerCase()];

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
