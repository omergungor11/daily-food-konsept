(function () {
  "use strict";

  function prepareForms() {
    document.querySelectorAll(".w-form form").forEach(function (form) {
      form.removeAttribute("action");
      form.removeAttribute("data-turnstile-sitekey");
    });
  }

  function validateForm(form) {
    form.querySelectorAll("input, textarea, select").forEach(function (field) {
      field.setCustomValidity("");
      if (field.required && field.type !== "checkbox" && !field.value.trim()) {
        field.setCustomValidity("Please complete this field.");
      }
      field.setAttribute("aria-invalid", String(!field.checkValidity()));
    });
    return form.reportValidity();
  }

  function showConfirmation(form) {
    var wrapper = form.closest(".w-form");
    var success = wrapper.querySelector(".w-form-done");
    var failure = wrapper.querySelector(".w-form-fail");
    var estimator = form.closest("[data-ge-wizard]");

    if (!success) {
      success = document.createElement("div");
      success.className = "w-form-done";
      wrapper.appendChild(success);
    }

    if (failure) failure.style.display = "none";
    success.setAttribute("role", "status");
    success.setAttribute("tabindex", "-1");

    if (estimator && window.BLVEstimator) {
      var result = estimator.querySelector("[data-ge-result]");
      var note = result && result.querySelector(".estimator-result-note");
      var offer = result && result.querySelector(".estimator-result-item:last-child");
      if (note) {
        note.textContent = "Sample estimate: prices, quantities and dates are illustrative placeholders calculated locally from your selections. Your contact details have not been sent, and no offer has been requested.";
      }
      if (offer) {
        var offerLabel = offer.querySelector(".estimator-result-item-label");
        var offerValue = offer.querySelector(".estimator-result-item-value");
        if (offerLabel) offerLabel.textContent = "Estimate type";
        if (offerValue) offerValue.textContent = "Sample estimate";
      }
      success.textContent = "Your demonstration estimate is ready.";
      // The original estimator observes this state and displays its calculated result.
      success.style.display = "block";
      return;
    }

    form.style.display = "none";
    success.textContent = "Thank you. Your inquiry has been completed in this demonstration. No message has been sent.";
    success.style.display = "block";
    success.focus({ preventScroll: true });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  // Capture before the original delegated form handler can submit to its service.
  window.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.closest(".w-form")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (validateForm(form)) showConfirmation(form);
  }, true);

  document.addEventListener("input", function (event) {
    var field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      field.setCustomValidity("");
      field.removeAttribute("aria-invalid");
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", prepareForms, { once: true });
  } else {
    prepareForms();
  }
})();
