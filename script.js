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

const quizDialog = document.querySelector("#color-quiz");
const openQuizButton = document.querySelector("#open-color-quiz");
const quizCloseButton = quizDialog?.querySelector(".quiz-close");
const quizForm = document.querySelector("#quiz-form");
const quizQuestions = [...document.querySelectorAll(".quiz-question")];
const quizStep = document.querySelector("#quiz-step");
const quizTitle = document.querySelector("#quiz-title");
const quizBack = document.querySelector("#quiz-back");
const quizNext = document.querySelector("#quiz-next");
const quizResult = document.querySelector("#quiz-result");
const quizRestart = document.querySelector("#quiz-restart");
const quizChoose = document.querySelector("#quiz-choose");

let quizIndex = 0;
let selectedQuizProfile = null;

const quizProfiles = {
  A: {
    title: "Perleťovo biela s trblietavo strieborným rohom",
    coat: "Perleťovo biela",
    horn: "Strieborný neón",
    coatImage: "img/white.jpg",
    hornImage: "img/silver.jpg",
  },
  B: {
    title: "Pastelovo ružová s dúhovým krištáľom",
    coat: "Pastelová ružová",
    horn: "Dúhový krištáľ",
    coatImage: "img/pink.jpg",
    hornImage: "img/rainbow.jpg",
  },
  C: {
    title: "Polnočná modrá srsť s strieborným neónom",
    coat: "Polnočná modrá",
    horn: "Strieborný neón",
    coatImage: "img/blue.jpg",
    hornImage: "img/silver.jpg",
  },
};

function showQuizQuestion(index) {
  quizIndex = index;
  quizQuestions.forEach((question, questionIndex) => {
    question.hidden = questionIndex !== index;
  });
  quizStep.textContent = `Otázka ${index + 1} z ${quizQuestions.length}`;
  quizBack.hidden = index === 0;
  quizNext.innerHTML =
    index === quizQuestions.length - 1
      ? 'Zobraziť výsledok <span aria-hidden="true">★</span>'
      : 'Ďalej <span aria-hidden="true">→</span>';
}

function resetQuiz() {
  quizForm?.reset();
  quizResult.hidden = true;
  quizTitle.hidden = false;
  quizStep.hidden = false;
  document.querySelector(".quiz-questions").hidden = false;
  document.querySelector(".quiz-actions").hidden = false;
  quizBack.hidden = false;
  quizNext.hidden = false;
  showQuizQuestion(0);
}

function calculateQuizResult() {
  const counts = { A: 0, B: 0, C: 0 };
  for (let i = 1; i <= quizQuestions.length; i += 1) {
    const answer = quizForm.elements[`question-${i}`].value;
    if (answer) counts[answer] += 1;
  }

  const highestCount = Math.max(...Object.values(counts));
  const winners = Object.keys(counts).filter((letter) => counts[letter] === highestCount);
  const winner = winners[Math.floor(Math.random() * winners.length)];
  return quizProfiles[winner];
}

function showQuizResult() {
  selectedQuizProfile = calculateQuizResult();
  document.querySelector(".quiz-questions").hidden = true;
  document.querySelector(".quiz-actions").hidden = true;
  quizBack.hidden = true;
  quizNext.hidden = true;
  quizStep.hidden = true;
  quizTitle.hidden = true;
  quizResult.hidden = false;
  document.querySelector("#quiz-result-title").textContent = selectedQuizProfile.title;
  document.querySelector("#quiz-result-text").textContent =
    `Srsť: ${selectedQuizProfile.coat}. Roh: ${selectedQuizProfile.horn}.`;

  const coatImage = document.querySelector("#quiz-result-coat-image");
  const hornImage = document.querySelector("#quiz-result-horn-image");
  coatImage.src = selectedQuizProfile.coatImage;
  coatImage.alt = `Ukážka sfarbenia srsti ${selectedQuizProfile.coat}`;
  hornImage.src = selectedQuizProfile.hornImage;
  hornImage.alt = `Ukážka sfarbenia rohu ${selectedQuizProfile.horn}`;
}

openQuizButton?.addEventListener("click", () => {
  resetQuiz();
  quizDialog?.showModal();
});

quizCloseButton?.addEventListener("click", () => quizDialog?.close());

quizDialog?.addEventListener("click", (event) => {
  if (event.target === quizDialog) quizDialog.close();
});

quizBack?.addEventListener("click", () => showQuizQuestion(Math.max(0, quizIndex - 1)));

function openSelectedProfileInInquiry(profile) {
  const coatSelect = document.querySelector("#coat");
  const hornSelect = document.querySelector("#horn");
  coatSelect.value = profile.coat;
  hornSelect.value = profile.horn;

  const inquiryForm = document.querySelector("#inquiry-form");
  inquiryForm.classList.add("quiz-selection");

  const existingSummary = inquiryForm.querySelector(".quiz-selection-summary");
  if (existingSummary) existingSummary.remove();

  const summary = document.createElement("p");
  summary.className = "quiz-selection-summary";
  summary.innerHTML =
    `<strong>Vybraná kombinácia:</strong> ${profile.coat} + ${profile.horn}`;
  inquiryForm.insertBefore(summary, inquiryForm.firstChild);

  quizDialog?.close();
  document.querySelector("#obhliadka")?.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => document.querySelector("#full-name")?.focus(), 500);
}

quizNext?.addEventListener("click", () => {
  const currentQuestion = quizQuestions[quizIndex];
  const selected = currentQuestion.querySelector("input:checked");
  if (!selected) {
    currentQuestion.querySelector("input")?.focus();
    return;
  }
  if (quizIndex === quizQuestions.length - 1) {
    showQuizResult();
  } else {
    showQuizQuestion(quizIndex + 1);
  }
});

quizRestart?.addEventListener("click", resetQuiz);

quizChoose?.addEventListener("click", () => {
  if (selectedQuizProfile) openSelectedProfileInInquiry(selectedQuizProfile);
});
