const inquiryForm = document.querySelector("#inquiry-form");
const formResponse = document.querySelector("#form-response");
const submitButton = inquiryForm?.querySelector('button[type="submit"]');

if (inquiryForm && formResponse && submitButton) {
  submitButton.disabled = false;

  inquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formResponse.textContent =
      "Ďakujeme za vyplnenie. Toto je ukážkový formulár — váš dopyt sa neodoslal.";
    formResponse.hidden = false;
  });
}
