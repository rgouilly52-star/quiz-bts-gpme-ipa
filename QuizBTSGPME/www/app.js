const quizzes = {
  cejm: {
    title: "CEJM - entraînement complet",
    shortTitle: "CEJM",
    duration: "54 questions",
    level: "BTS GPME",
    description:
      "Économie, droit et management avec des questions de méthode et des mini-cas pour s'entraîner à argumenter.",
    questions: []
  },
  gestion: {
    title: "Gestion et comptabilité BTS GPME",
    shortTitle: "Gestion/compta",
    duration: "40 questions",
    level: "Sans compta générale lourde",
    description:
      "Calculs commerciaux, TVA, marges, coûts, seuil de rentabilité, trésorerie, diagnostic financier et tableaux de bord.",
    questions: []
  }
};

let activeQuizKey = null;
let activeQuestions = [];
let activeLevel = "intermediaire";
let activeCount = 20;
let currentIndex = 0;
let score = 0;
let selectedAnswer = null;
let locked = false;
let history = [];

const homeView = document.getElementById("homeView");
const quizView = document.getElementById("quizView");
const resultView = document.getElementById("resultView");
const quizGrid = document.getElementById("quizGrid");
const sessionPill = document.getElementById("sessionPill");
const quizCategory = document.getElementById("quizCategory");
const quizTitle = document.getElementById("quizTitle");
const liveScore = document.getElementById("liveScore");
const progressText = document.getElementById("progressText");
const difficultyText = document.getElementById("difficultyText");
const progressBar = document.getElementById("progressBar");
const questionTheme = document.getElementById("questionTheme");
const questionType = document.getElementById("questionType");
const questionText = document.getElementById("questionText");
const answersList = document.getElementById("answersList");
const feedbackBox = document.getElementById("feedbackBox");
const feedbackTitle = document.getElementById("feedbackTitle");
const feedbackText = document.getElementById("feedbackText");
const methodNote = document.getElementById("methodNote");
const nextButton = document.getElementById("nextButton");
const skipButton = document.getElementById("skipButton");
const backButton = document.getElementById("backButton");
const resultLabel = document.getElementById("resultLabel");
const resultTitle = document.getElementById("resultTitle");
const resultAdvice = document.getElementById("resultAdvice");
const resultStats = document.getElementById("resultStats");
const reviewList = document.getElementById("reviewList");
const retryWrongButton = document.getElementById("retryWrongButton");
const restartButton = document.getElementById("restartButton");
const homeButton = document.getElementById("homeButton");

const levelLabels = {
  facile: "Facile",
  intermediaire: "Intermediaire",
  difficile: "Difficile"
};

const levelDescriptions = {
  facile: "Definitions, notions de base et calculs directs.",
  intermediaire: "Applications BTS avec petites interpretations.",
  difficile: "Analyse, pieges classiques et raisonnement de copie."
};

const questionCounts = [15, 20, 30, 40];

function shuffle(items) {
  return [...items]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

function showOnly(view) {
  [homeView, quizView, resultView].forEach((element) => element.classList.add("hidden"));
  view.classList.remove("hidden");
}

function buildHome() {
  quizGrid.innerHTML = "";
  Object.entries(quizzes).forEach(([key, quiz]) => {
    const card = document.createElement("article");
    card.className = "quiz-card";
    card.dataset.quizCard = key;
    card.innerHTML = `
      <div>
        <span class="tag">${quiz.level}</span>
        <h3>${quiz.title}</h3>
        <p>${quiz.description}</p>
      </div>
      <div class="quiz-settings" aria-label="Parametres du quiz ${quiz.shortTitle}">
        <div>
          <label>Niveau</label>
          <div class="segmented" role="group" aria-label="Choix du niveau">
            <button class="level-choice" type="button" data-level="facile">Facile</button>
            <button class="level-choice selected" type="button" data-level="intermediaire">Intermediaire</button>
            <button class="level-choice" type="button" data-level="difficile">Difficile</button>
          </div>
          <p class="setting-help" data-level-help>${levelDescriptions.intermediaire}</p>
        </div>
        <div>
          <label for="count-${key}">Nombre de questions</label>
          <select id="count-${key}" class="count-select">
            ${questionCounts.map((count) => `<option value="${count}" ${count === 20 ? "selected" : ""}>${count}</option>`).join("")}
          </select>
        </div>
      </div>
      <div class="quiz-card-footer">
        <span class="metrics">${quiz.duration}</span>
        <button class="primary-button" type="button" data-quiz="${key}">Lancer</button>
      </div>
    `;
    quizGrid.appendChild(card);
  });
}

function isQuestionForLevel(question, level) {
  const difficulty = question.difficulty.toLowerCase();
  if (level === "facile") return difficulty.includes("fondamental");
  if (level === "difficile") return difficulty.includes("analyse");
  return difficulty.includes("application") || difficulty.includes("fondamental");
}

function buildQuestionSet(key, level, count) {
  const allQuestions = quizzes[key].questions;
  const preferred = allQuestions.filter((question) => isQuestionForLevel(question, level));
  const fallback = allQuestions.filter((question) => !preferred.includes(question));
  return [...shuffle(preferred), ...shuffle(fallback)].slice(0, Math.min(count, allQuestions.length));
}

function startQuiz(key, questions = null, level = activeLevel, count = activeCount) {
  activeQuizKey = key;
  activeLevel = level;
  activeCount = count;
  const sourceQuestions = questions || buildQuestionSet(key, level, count);
  activeQuestions = shuffle(sourceQuestions).map((question) => {
    const answerOrder = shuffle(question.answers.map((answer, index) => ({ answer, index })));
    return {
      ...question,
      shuffledAnswers: answerOrder,
      shuffledCorrect: answerOrder.findIndex((entry) => entry.index === question.correct)
    };
  });
  currentIndex = 0;
  score = 0;
  selectedAnswer = null;
  locked = false;
  history = [];
  sessionPill.textContent = `${quizzes[key].shortTitle} · ${levelLabels[level]} · ${activeQuestions.length} questions`;
  liveScore.textContent = "0";
  showOnly(quizView);
  renderQuestion();
}

function renderQuestion() {
  const question = activeQuestions[currentIndex];
  selectedAnswer = null;
  locked = false;
  quizCategory.textContent = `${quizzes[activeQuizKey].shortTitle} · ${levelLabels[activeLevel]}`;
  quizTitle.textContent = quizzes[activeQuizKey].title;
  progressText.textContent = `Question ${currentIndex + 1} / ${activeQuestions.length}`;
  difficultyText.textContent = question.difficulty;
  progressBar.style.width = `${((currentIndex + 1) / activeQuestions.length) * 100}%`;
  questionTheme.textContent = question.theme;
  questionType.textContent = "QCM";
  questionText.textContent = question.text;
  feedbackBox.classList.add("hidden");
  nextButton.textContent = "Valider";
  nextButton.disabled = true;
  skipButton.disabled = false;

  answersList.innerHTML = "";
  question.shuffledAnswers.forEach((entry, index) => {
    const button = document.createElement("button");
    button.className = "answer-button";
    button.type = "button";
    button.textContent = entry.answer;
    button.addEventListener("click", () => selectAnswer(index));
    answersList.appendChild(button);
  });
}

function selectAnswer(index) {
  if (locked) return;
  selectedAnswer = index;
  [...answersList.children].forEach((button, buttonIndex) => {
    button.classList.toggle("selected", buttonIndex === index);
  });
  nextButton.disabled = false;
}

function validateAnswer(skipped = false) {
  if (locked) return;
  const question = activeQuestions[currentIndex];
  const isCorrect = !skipped && selectedAnswer === question.shuffledCorrect;
  locked = true;
  skipButton.disabled = true;
  nextButton.disabled = false;
  nextButton.textContent = currentIndex === activeQuestions.length - 1 ? "Voir le resultat" : "Question suivante";

  if (isCorrect) {
    score += 1;
    liveScore.textContent = String(score);
  }

  [...answersList.children].forEach((button, index) => {
    button.disabled = true;
    if (index === question.shuffledCorrect) button.classList.add("correct");
    if (!isCorrect && index === selectedAnswer) button.classList.add("wrong");
  });

  feedbackTitle.textContent = isCorrect ? "Bonne reponse" : skipped ? "Question passee" : "A revoir";
  feedbackText.textContent = question.explanation;
  methodNote.textContent = question.method;
  feedbackBox.classList.remove("hidden");

  history.push({
    question,
    selectedAnswer,
    skipped,
    isCorrect
  });
}

function goNext() {
  if (!locked) {
    validateAnswer(false);
    return;
  }
  if (currentIndex < activeQuestions.length - 1) {
    currentIndex += 1;
    renderQuestion();
  } else {
    renderResults();
  }
}

function renderResults() {
  const total = activeQuestions.length;
  const percent = Math.round((score / total) * 100);
  const wrongItems = history.filter((item) => !item.isCorrect);
  resultLabel.textContent = quizzes[activeQuizKey].shortTitle;
  resultTitle.textContent = `${score} / ${total} - ${percent} %`;
  resultAdvice.textContent = getAdvice(percent);
  retryWrongButton.disabled = wrongItems.length === 0;

  const themes = {};
  history.forEach((item) => {
    themes[item.question.theme] ||= { total: 0, correct: 0 };
    themes[item.question.theme].total += 1;
    if (item.isCorrect) themes[item.question.theme].correct += 1;
  });

  resultStats.innerHTML = `
    <div class="stat"><strong>${score}</strong><span>bonnes reponses</span></div>
    <div class="stat"><strong>${total - score}</strong><span>points a revoir</span></div>
    <div class="stat"><strong>${percent}%</strong><span>score global</span></div>
    <div class="stat"><strong>${Object.keys(themes).length}</strong><span>themes travailles</span></div>
  `;

  reviewList.innerHTML = "";
  history.forEach((item, index) => {
    const correctText = item.question.shuffledAnswers[item.question.shuffledCorrect].answer;
    const chosenText =
      item.selectedAnswer === null || item.selectedAnswer === undefined
        ? "Non repondu"
        : item.question.shuffledAnswers[item.selectedAnswer].answer;
    const review = document.createElement("article");
    review.className = "review-item";
    review.innerHTML = `
      <strong>${index + 1}. ${item.question.text}</strong>
      <p><b>Ta reponse :</b> ${chosenText}</p>
      <p><b>Bonne reponse :</b> ${correctText}</p>
      <p>${item.question.explanation}</p>
      <p><b>Methode :</b> ${item.question.method}</p>
    `;
    reviewList.appendChild(review);
  });

  showOnly(resultView);
}

function getAdvice(percent) {
  if (percent >= 85) return "Tres solide. Travaille surtout la rapidite et les formulations de copie.";
  if (percent >= 65) return "Bonne base. Reprends les erreurs et entraine-toi a justifier chaque reponse.";
  if (percent >= 45) return "Tu as les premiers reperes. Revois les notions confondues puis relance les erreurs.";
  return "On consolide les bases : refais le quiz par blocs et lis bien les corrections avant de passer a la suite.";
}

quizGrid.addEventListener("click", (event) => {
  const levelButton = event.target.closest("[data-level]");
  if (levelButton) {
    const card = levelButton.closest("[data-quiz-card]");
    card.querySelectorAll(".level-choice").forEach((button) => button.classList.remove("selected"));
    levelButton.classList.add("selected");
    card.querySelector("[data-level-help]").textContent = levelDescriptions[levelButton.dataset.level];
    return;
  }

  const button = event.target.closest("[data-quiz]");
  if (button) {
    const card = button.closest("[data-quiz-card]");
    const selectedLevel = card.querySelector(".level-choice.selected").dataset.level;
    const selectedCount = Number(card.querySelector(".count-select").value);
    startQuiz(button.dataset.quiz, null, selectedLevel, selectedCount);
  }
});

nextButton.addEventListener("click", goNext);
skipButton.addEventListener("click", () => validateAnswer(true));
backButton.addEventListener("click", () => {
  sessionPill.textContent = "Choisis une matière";
  showOnly(homeView);
});
restartButton.addEventListener("click", () => startQuiz(activeQuizKey, null, activeLevel, activeCount));
homeButton.addEventListener("click", () => {
  sessionPill.textContent = "Choisis une matière";
  showOnly(homeView);
});
retryWrongButton.addEventListener("click", () => {
  const wrongQuestions = history.filter((item) => !item.isCorrect).map((item) => item.question);
  if (wrongQuestions.length > 0) startQuiz(activeQuizKey, wrongQuestions, activeLevel, wrongQuestions.length);
});

buildHome();