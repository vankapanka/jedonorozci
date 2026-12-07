const profileStorageKey = "magicka-farma-profiles";
const currentProfileKey = "magicka-farma-current-profile";

function readProfiles() {
  const savedProfiles = window.localStorage.getItem(profileStorageKey);
  if (!savedProfiles) return {};

  const profiles = JSON.parse(savedProfiles);
  if (!profiles || typeof profiles !== "object" || Array.isArray(profiles)) {
    throw new Error("Údaje profilov majú neočakávaný formát.");
  }
  return profiles;
}

function getCurrentProfile() {
  const email = window.localStorage.getItem(currentProfileKey);
  if (!email) return null;

  const profiles = readProfiles();
  const profile = profiles[email];
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    throw new Error("Aktívny profil sa nenašiel.");
  }
  return { email, profile, profiles };
}

function updateCurrentProfile(update) {
  const currentProfile = getCurrentProfile();
  if (!currentProfile) return null;

  const profile = update(currentProfile.profile);
  currentProfile.profiles[currentProfile.email] = profile;
  window.localStorage.setItem(
    profileStorageKey,
    JSON.stringify(currentProfile.profiles),
  );
  return { email: currentProfile.email, profile };
}

const inquiryForm = document.querySelector("#inquiry-form");
const formResponse = document.querySelector("#form-response");
const submitButton = inquiryForm?.querySelector('button[type="submit"]');

if (inquiryForm) {
  const inquiryParams = new URLSearchParams(window.location.search);
  const coatSelect = inquiryForm.querySelector("#coat");
  const hornSelect = inquiryForm.querySelector("#horn");

  try {
    const currentProfile = getCurrentProfile();
    const emailInput = inquiryForm.querySelector("#email");
    if (currentProfile && emailInput && !emailInput.value) {
      emailInput.value = currentProfile.email;
    }
  } catch (error) {
    if (formResponse) {
      formResponse.textContent = `Profil sa nepodarilo načítať: ${error.message}`;
      formResponse.hidden = false;
    }
  }

  for (const [select, value] of [
    [coatSelect, inquiryParams.get("coat")],
    [hornSelect, inquiryParams.get("horn")],
  ]) {
    if (select && value && [...select.options].some((option) => option.value === value)) {
      select.value = value;
    }
  }
}

if (inquiryForm && formResponse && submitButton) {
  submitButton.disabled = false;

  inquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const savedProfile = updateCurrentProfile((profile) => ({
        ...profile,
        inquiries: [
          ...(Array.isArray(profile.inquiries) ? profile.inquiries : []),
          {
            name: inquiryForm.elements.name.value.trim(),
            email: inquiryForm.elements.email.value.trim(),
            coat: inquiryForm.elements.coat.value,
            horn: inquiryForm.elements.horn.value,
            date: inquiryForm.elements.date.value,
            note: inquiryForm.elements.note.value.trim(),
            submittedAt: new Date().toISOString(),
          },
        ],
      }));
      formResponse.textContent = savedProfile
        ? "Ďakujeme za váš dopyt! Toto je iba ukážkový formulár, preto sa dopyt v skutočnosti neodoslal. Uložil sa iba vo vašom ukážkovom profile v tomto prehliadači."
        : "Ďakujeme za váš dopyt! Toto je iba ukážkový formulár, preto sa dopyt v skutočnosti neodoslal. Po prihlásení do ukážkového profilu by sa uložil iba v tomto prehliadači.";
    } catch (error) {
      formResponse.textContent = `Ďakujeme za váš dopyt! Toto je iba ukážkový formulár, preto sa dopyt v skutočnosti neodoslal. Dopyt sa nepodarilo uložiť do profilu: ${error.message}`;
    }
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
  const inquiryUrl = new URL("obhliadka.html", window.location.href);
  inquiryUrl.searchParams.set("coat", profile.coat);
  inquiryUrl.searchParams.set("horn", profile.horn);
  window.location.href = inquiryUrl;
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

const blogPosts = document.querySelector("#blog-posts");
const blogFilters = [...document.querySelectorAll(".blog-filter")];
const blogEmpty = document.querySelector("#blog-empty");
const blogStatus = document.querySelector("#blog-status");
const writeBlogForm = document.querySelector("#write-blog-form");
const writeBlogStatus = document.querySelector("#blog-form-status");
const blogLoginGate = document.querySelector("#blog-login-gate");
const articleDetail = document.querySelector("#article-detail");
const articleReader = document.querySelector("#article-reader");
const articleCategory = document.querySelector("#article-category");
const articleReaderTitle = document.querySelector("#article-reader-title");
const blogCategoryNames = {
  journal: "Denník chovateľa",
  encyclopedia: "Encyklopédia druhov",
  legends: "Magické legendy",
};
const blogStorageKey = "magicka-farma-blog-posts";
let selectedBlogFilter = "all";
let selectedArticleId = "article-1";
let userBlogPosts = [];

function setBlogMessage(element, message) {
  if (element) element.textContent = message;
}

function syncBlogAuthoringAccess() {
  if (!writeBlogForm || !blogLoginGate) return;

  try {
    const currentProfile = getCurrentProfile();
    writeBlogForm.hidden = !currentProfile;
    blogLoginGate.hidden = Boolean(currentProfile);
  } catch (error) {
    writeBlogForm.hidden = true;
    blogLoginGate.hidden = false;
    setBlogMessage(
      writeBlogStatus,
      `Prihlasovací profil sa nepodarilo overiť: ${error.message}`,
    );
  }
}

function isValidBlogPost(post) {
  return (
    post &&
    typeof post.id === "string" &&
    typeof post.title === "string" &&
    typeof post.excerpt === "string" &&
    typeof post.body === "string" &&
    typeof post.tip === "string" &&
    Object.hasOwn(blogCategoryNames, post.category)
  );
}

function applyBlogFilter(filter) {
  selectedBlogFilter = filter;
  blogFilters.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const allPosts = [...(blogPosts?.querySelectorAll(".blog-article-link") ?? [])];
  const visiblePosts = allPosts.filter(
    (post) => filter === "all" || post.dataset.category === filter,
  );
  allPosts.forEach((post) => {
    post.hidden = !visiblePosts.includes(post);
  });
  if (blogEmpty) blogEmpty.hidden = visiblePosts.length > 0;

  const selectedPost = visiblePosts.find((post) => post.dataset.article === selectedArticleId);
  if (selectedPost) {
    showBlogArticle(selectedPost);
  } else if (visiblePosts[0]) {
    showBlogArticle(visiblePosts[0]);
  } else if (!visiblePosts.length && articleReader) {
    articleReader.hidden = true;
  }
}

function createUserBlogLink(post) {
  const button = document.createElement("button");
  button.className = "blog-article-link";
  button.type = "button";
  button.dataset.category = post.category;
  button.dataset.article = post.id;
  button.setAttribute("aria-current", "false");

  const category = document.createElement("p");
  category.className = "blog-category";
  category.textContent = blogCategoryNames[post.category];
  const title = document.createElement("span");
  title.className = "blog-article-link-title";
  title.textContent = post.title;
  button.append(category, title);
  return button;
}

function renderUserBlogPosts() {
  userBlogPosts.forEach((post) => {
    const alreadyRendered = [...blogPosts.querySelectorAll(".blog-article-link")].some(
      (link) => link.dataset.article === post.id,
    );
    if (!alreadyRendered) {
      blogPosts.prepend(createUserBlogLink(post));
    }
  });
}

function loadUserBlogPosts() {
  try {
    const savedPosts = window.localStorage.getItem(blogStorageKey);
    if (!savedPosts) return;

    const parsedPosts = JSON.parse(savedPosts);
    if (!Array.isArray(parsedPosts)) {
      throw new Error("Uložené články nemajú očakávaný formát.");
    }

    userBlogPosts = parsedPosts.filter(isValidBlogPost);
    if (userBlogPosts.length !== parsedPosts.length) {
      setBlogMessage(writeBlogStatus, "Niektoré uložené články sa nedali načítať.");
    }
    renderUserBlogPosts();
  } catch (error) {
    setBlogMessage(
      writeBlogStatus,
      `Uložené články sa nepodarilo načítať: ${error.message}`,
    );
  }
}

function showBlogArticle(link) {
  if (!articleDetail || !articleReader || !articleCategory || !articleReaderTitle) return;
  const articleId = link.dataset.article;
  articleDetail.replaceChildren();

  articleCategory.textContent = blogCategoryNames[link.dataset.category];
  articleReaderTitle.textContent =
    link.querySelector(".blog-article-link-title").textContent;
  selectedArticleId = articleId;
  blogPosts.querySelectorAll(".blog-article-link").forEach((articleLink) => {
    const isSelected = articleLink === link;
    articleLink.classList.toggle("is-active", isSelected);
    articleLink.setAttribute("aria-current", String(isSelected));
  });

  const savedPost = userBlogPosts.find((post) => post.id === articleId);
  const template = document.getElementById(articleId);
  if (savedPost) {
    savedPost.body.split(/\n\s*\n/).forEach((paragraph) => {
      if (!paragraph.trim()) return;
      const bodyParagraph = document.createElement("p");
      bodyParagraph.textContent = paragraph.trim();
      articleDetail.append(bodyParagraph);
    });

    if (savedPost.tip) {
      const tip = document.createElement("blockquote");
      const label = document.createElement("strong");
      label.textContent = "Tip z rezervácie: ";
      tip.append(label, document.createTextNode(savedPost.tip));
      articleDetail.append(tip);
    }
  } else if (template instanceof HTMLTemplateElement) {
    articleDetail.append(template.content.cloneNode(true));
  } else {
    setBlogMessage(blogStatus, "Obsah článku sa nepodarilo nájsť.");
    return;
  }
  articleReader.hidden = false;
}

blogFilters.forEach((button) => {
  button.addEventListener("click", () => applyBlogFilter(button.dataset.filter));
});

blogPosts?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const articleLink = event.target.closest(".blog-article-link");
  if (articleLink && !articleLink.hidden) showBlogArticle(articleLink);
});

writeBlogForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  let currentProfile;
  try {
    currentProfile = getCurrentProfile();
  } catch (error) {
    setBlogMessage(
      writeBlogStatus,
      `Prihlasovací profil sa nepodarilo overiť: ${error.message}`,
    );
    syncBlogAuthoringAccess();
    return;
  }
  if (!currentProfile) {
    setBlogMessage(writeBlogStatus, "Ak chcete napísať článok, najprv sa prihláste do ukážkového profilu.");
    syncBlogAuthoringAccess();
    return;
  }

  const formData = new FormData(writeBlogForm);
  const post = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    author: currentProfile.email,
    title: formData.get("title").toString().trim(),
    category: formData.get("category").toString(),
    excerpt: formData.get("excerpt").toString().trim(),
    body: formData.get("body").toString().trim(),
    tip: formData.get("tip").toString().trim(),
  };

  try {
    window.localStorage.setItem(
      blogStorageKey,
      JSON.stringify([...userBlogPosts, post]),
    );
  } catch (error) {
    setBlogMessage(
      writeBlogStatus,
      `Článok sa nepodarilo uložiť. Skontrolujte dostupné miesto v prehliadači: ${error.message}`,
    );
    return;
  }

  userBlogPosts.push(post);
  renderUserBlogPosts();
  writeBlogForm.reset();
  applyBlogFilter("all");
  const newPostLink = [...blogPosts.querySelectorAll(".blog-article-link")].find(
    (link) => link.dataset.article === post.id,
  );
  if (newPostLink) showBlogArticle(newPostLink);
  setBlogMessage(writeBlogStatus, "Článok bol uložený a pridaný do zoznamu.");
  blogPosts?.scrollIntoView({ behavior: "smooth", block: "start" });
});

if (blogPosts && writeBlogForm) {
  syncBlogAuthoringAccess();
  loadUserBlogPosts();
  const initialArticle = [...blogPosts.querySelectorAll(".blog-article-link")].find(
    (link) => link.dataset.article === selectedArticleId,
  );
  if (initialArticle) showBlogArticle(initialArticle);
  applyBlogFilter(selectedBlogFilter);
}

window.addEventListener("storage", (event) => {
  if (event.key === currentProfileKey || event.key === profileStorageKey) {
    syncBlogAuthoringAccess();
  }
});

const favoriteColorNames = {
  "coat-pearl": "Srsť — Perleťovo biela",
  "coat-midnight": "Srsť — Polnočná modrá",
  "coat-pink": "Srsť — Pastelová ružová",
  "horn-gold": "Roh — Trblietavý zlatý",
  "horn-rainbow": "Roh — Dúhový krištáľ",
  "horn-silver": "Roh — Strieborný neón",
};
const favoriteButtons = [...document.querySelectorAll(".color-favorite")];
const favoriteStatus = document.querySelector("#favorite-status");
const favoriteLoginLink = document.querySelector("#favorite-login-link");

function syncFavoriteButtons(favorites = []) {
  const favoriteIds = new Set(
    favorites.filter((favorite) => Object.hasOwn(favoriteColorNames, favorite.id))
      .map((favorite) => favorite.id),
  );
  favoriteButtons.forEach((button) => {
    const isFavorite = favoriteIds.has(button.dataset.favoriteId);
    button.setAttribute("aria-pressed", String(isFavorite));
    button.textContent = isFavorite
      ? "♥ Odobrať z obľúbených"
      : "♡ Pridať medzi obľúbené";
  });
}

favoriteButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const favoriteId = button.dataset.favoriteId;
    if (!Object.hasOwn(favoriteColorNames, favoriteId)) return;

    try {
      const currentProfile = getCurrentProfile();
      if (!currentProfile) {
        setBlogMessage(favoriteStatus, "Na ukladanie obľúbených sa prihláste do ukážkového profilu.");
        if (favoriteLoginLink) favoriteLoginLink.hidden = false;
        return;
      }

      const isFavorite = (currentProfile.profile.favorites ?? []).some(
        (favorite) => favorite.id === favoriteId,
      );
      const updatedProfile = updateCurrentProfile((profile) => {
        const favorites = Array.isArray(profile.favorites)
          ? profile.favorites.filter((favorite) => favorite.id !== favoriteId)
          : [];
        if (!isFavorite) {
          favorites.push({ id: favoriteId, label: favoriteColorNames[favoriteId] });
        }
        return { ...profile, favorites };
      });

      syncFavoriteButtons(updatedProfile.profile.favorites);
      setBlogMessage(
        favoriteStatus,
        isFavorite ? "Sfarbenie bolo odobraté z obľúbených." : "Sfarbenie bolo uložené medzi obľúbené.",
      );
    } catch (error) {
      setBlogMessage(favoriteStatus, `Obľúbené sfarbenie sa nepodarilo uložiť: ${error.message}`);
    }
  });
});

if (favoriteButtons.length) {
  try {
    const currentProfile = getCurrentProfile();
    syncFavoriteButtons(currentProfile?.profile.favorites ?? []);
    if (favoriteLoginLink) favoriteLoginLink.hidden = Boolean(currentProfile);
  } catch (error) {
    setBlogMessage(favoriteStatus, `Profil sa nepodarilo načítať: ${error.message}`);
  }
}

const profileLoginForm = document.querySelector("#profile-login-form");
const profileEmailInput = document.querySelector("#profile-email");
const profileEmailLabel = document.querySelector("#profile-email-label");
const profileDashboard = document.querySelector("#profile-dashboard");
const profileStatus = document.querySelector("#profile-status");
const favoritesList = document.querySelector("#profile-favorites");
const favoritesEmpty = document.querySelector("#favorites-empty");
const inquiriesList = document.querySelector("#profile-inquiries");
const inquiriesEmpty = document.querySelector("#inquiries-empty");

function renderProfile() {
  const currentProfile = getCurrentProfile();
  if (!profileLoginForm || !profileDashboard) return;
  profileLoginForm.hidden = Boolean(currentProfile);
  profileDashboard.hidden = !currentProfile;
  if (!currentProfile) return;

  profileEmailLabel.textContent = currentProfile.email;
  const favorites = Array.isArray(currentProfile.profile.favorites)
    ? currentProfile.profile.favorites.filter((favorite) =>
        Object.hasOwn(favoriteColorNames, favorite.id),
      )
    : [];
  favoritesList.replaceChildren();
  favorites.forEach((favorite) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `katalog.html#${favorite.id}`;
    link.textContent = favoriteColorNames[favorite.id];
    const removeButton = document.createElement("button");
    removeButton.className = "profile-remove-favorite";
    removeButton.type = "button";
    removeButton.dataset.removeFavorite = favorite.id;
    removeButton.textContent = "Odobrať";
    item.append(link, removeButton);
    favoritesList.append(item);
  });
  favoritesEmpty.hidden = favorites.length > 0;

  const inquiries = Array.isArray(currentProfile.profile.inquiries)
    ? currentProfile.profile.inquiries
    : [];
  inquiriesList.replaceChildren();
  inquiries.forEach((inquiry) => {
    const card = document.createElement("article");
    card.className = "profile-inquiry-card";
    const heading = document.createElement("h4");
    heading.textContent = `Dopyt z ${new Date(inquiry.submittedAt).toLocaleString("sk-SK")}`;
    const details = document.createElement("p");
    const colors = [inquiry.coat, inquiry.horn].filter(Boolean).join(" · ");
    details.textContent = [
      inquiry.name,
      colors,
      inquiry.date && `Preferovaný dátum: ${inquiry.date}`,
      inquiry.note,
    ].filter(Boolean).join(" — ");
    card.append(heading, details);
    inquiriesList.append(card);
  });
  inquiriesEmpty.hidden = inquiries.length > 0;
  syncFavoriteButtons(favorites);
}

profileLoginForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = profileEmailInput.value.trim().toLowerCase();
  try {
    const profiles = readProfiles();
    if (!profiles[email]) profiles[email] = { favorites: [], inquiries: [] };
    window.localStorage.setItem(profileStorageKey, JSON.stringify(profiles));
    window.localStorage.setItem(currentProfileKey, email);
    renderProfile();
    setBlogMessage(profileStatus, "Ukážkový profil je pripravený v tomto prehliadači.");
  } catch (error) {
    setBlogMessage(profileStatus, `Profil sa nepodarilo otvoriť: ${error.message}`);
  }
});

document.querySelector("#profile-logout")?.addEventListener("click", () => {
  try {
    window.localStorage.removeItem(currentProfileKey);
    renderProfile();
    setBlogMessage(profileStatus, "Z ukážkového profilu ste sa odhlásili.");
  } catch (error) {
    setBlogMessage(profileStatus, `Odhlásenie sa nepodarilo: ${error.message}`);
  }
});

favoritesList?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const removeButton = event.target.closest("[data-remove-favorite]");
  if (!removeButton) return;

  try {
    updateCurrentProfile((profile) => ({
      ...profile,
      favorites: (Array.isArray(profile.favorites) ? profile.favorites : [])
        .filter((favorite) => favorite.id !== removeButton.dataset.removeFavorite),
    }));
    renderProfile();
  } catch (error) {
    setBlogMessage(profileStatus, `Obľúbené sfarbenie sa nepodarilo odobrať: ${error.message}`);
  }
});

if (profileLoginForm) {
  try {
    const currentProfile = getCurrentProfile();
    if (currentProfile) profileEmailInput.value = currentProfile.email;
    renderProfile();
  } catch (error) {
    setBlogMessage(profileStatus, `Profil sa nepodarilo načítať: ${error.message}`);
  }
}
