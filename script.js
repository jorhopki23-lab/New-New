(function () {
  const INQUIRY_EMAIL = "theory4collective@gmail.com";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mqDesktop = window.matchMedia("(min-width: 700px)");
  const heroVideos = document.querySelectorAll("[data-hero]");
  const motionButton = document.getElementById("hero-motion");
  let userPaused = false;

  function activeHero() {
    const name = mqDesktop.matches ? "desktop" : "mobile";
    return document.querySelector('[data-hero="' + name + '"]');
  }

  function updateMotionButton() {
    const video = activeHero();
    motionButton.hidden = reduceMotion.matches || !video;
    motionButton.textContent = video && !video.paused ? "Pause motion" : "Play motion";
  }

  function syncHeroPlayback() {
    const active = activeHero();
    heroVideos.forEach(function (video) {
      if (video !== active || reduceMotion.matches || userPaused) video.pause();
    });
    if (active && !reduceMotion.matches && !userPaused) {
      active.play().catch(updateMotionButton);
    }
    updateMotionButton();
  }

  heroVideos.forEach(function (video) {
    video.addEventListener("play", updateMotionButton);
    video.addEventListener("pause", updateMotionButton);
  });
  motionButton.addEventListener("click", function () {
    userPaused = !activeHero().paused;
    syncHeroPlayback();
  });
  mqDesktop.addEventListener("change", syncHeroPlayback);
  reduceMotion.addEventListener("change", syncHeroPlayback);
  syncHeroPlayback();

  const form = document.getElementById("inquiry-form");
  const status = document.getElementById("form-status");
  const mailLink = document.getElementById("mailto-link");

  function composeMailto(data) {
    const subject = "Shoot inquiry" + (data.brand ? " — " + data.brand : "");
    const lines = [
      "Name: " + (data.name || ""),
      "Brand: " + (data.brand || ""),
      "Budget range: " + (data.budget || "Prefer not to say"),
      "",
      "Project:",
      data.project || "",
    ];
    return (
      "mailto:" +
      INQUIRY_EMAIL +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(lines.join("\n"))
    );
  }

  if (mailLink) {
    mailLink.setAttribute("href", "mailto:" + INQUIRY_EMAIL + "?subject=" + encodeURIComponent("Shoot inquiry"));
  }

  if (form) {
    const requiredText = [form.elements.name, form.elements.brand, form.elements.project];

    function validateRequiredText() {
      const issues = [];
      requiredText.forEach(function (field) {
        const whitespaceOnly = field.value !== "" && field.value.trim() === "";
        const label = field.labels[0].textContent.trim();
        field.setCustomValidity(whitespaceOnly ? "Enter text for " + label + "." : "");
        if (whitespaceOnly) {
          field.setAttribute("aria-invalid", "true");
          issues.push(label);
        } else {
          field.removeAttribute("aria-invalid");
        }
      });
      return issues;
    }

    function showValidation(issues) {
      status.classList.toggle("is-error", issues.length > 0);
      status.textContent = issues.length ? "Enter text for: " + issues.join(", ") + "." : "";
    }

    form.addEventListener("input", function () {
      showValidation(validateRequiredText());
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const issues = validateRequiredText();
      showValidation(issues);

      if (!form.reportValidity()) {
        status.classList.add("is-error");
        if (!issues.length) status.textContent = "Please fill in your name, brand, and project.";
        return;
      }

      const data = {
        name: form.name.value.trim(),
        brand: form.brand.value.trim(),
        project: form.project.value.trim(),
        budget: form.budget.value.trim(),
      };

      const href = composeMailto(data);
      status.textContent = "Opening an email draft…";
      window.location.href = href;
    });
    form.hidden = false;
  }
})();
