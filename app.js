/* Module: exam setup and shared state */
(() => {
  "use strict";

  const startScreen = document.getElementById("start-screen");
  const examScreen = document.getElementById("exam-screen");
  const resultScreen = document.getElementById("result-screen");
  const startForm = document.getElementById("start-form");
  const nameInput = document.getElementById("student-name");
  const nameError = document.getElementById("name-error");
  const questionCount = document.getElementById("question-count");
  const examDuration = document.getElementById("exam-duration");
  const questionPosition = document.getElementById("question-position");
  const questionHeading = document.getElementById("question-heading");
  const answerArea = document.getElementById("answer-area");
  const timerDisplay = document.getElementById("timer");
  const backButton = document.getElementById("back-button");
  const nextButton = document.getElementById("next-button");
  const submitButton = document.getElementById("submit-button");
  const progressDots = document.getElementById("progress-dots");
  const progressTrack = document.querySelector(".progress-track");
  const progressBar = document.getElementById("progress-bar");

  const answers = Array(EXAM.questions.length).fill(null);
  let currentIndex = 0;
  let studentName = "";
  let remainingSeconds = EXAM.durationMinutes * 60;
  let timerInterval = null;
  let submitted = false;

  questionCount.textContent = String(EXAM.questions.length);
  examDuration.textContent = `${EXAM.durationMinutes} minutes`;
  document.title = EXAM.title;
  document.getElementById("page-title").textContent = EXAM.title;

  /* Module: question rendering and answer persistence */
  function saveCurrentAnswer() {
    const question = EXAM.questions[currentIndex];
    if (question.type === "number") {
      const input = answerArea.querySelector("input[type='number']");
      answers[currentIndex] = input && input.value.trim() !== "" ? input.value : null;
      return;
    }

    const selected = answerArea.querySelector("input[type='radio']:checked");
    answers[currentIndex] = selected ? Number(selected.value) : null;
  }

  function renderQuestion() {
    const question = EXAM.questions[currentIndex];
    questionPosition.textContent = `Question ${currentIndex + 1} of ${EXAM.questions.length}`;
    questionHeading.textContent = question.text;
    answerArea.replaceChildren();

    if (question.type === "mcq") {
      const group = document.createElement("fieldset");
      group.className = "options-group";
      const legend = document.createElement("legend");
      legend.textContent = "Choose one answer";
      group.append(legend);

      question.options.forEach((option, optionIndex) => {
        const label = document.createElement("label");
        label.className = "option-label";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `question-${question.id}`;
        radio.value = String(optionIndex);
        radio.checked = answers[currentIndex] === optionIndex;
        const optionText = document.createElement("span");
        optionText.textContent = option;
        label.append(radio, optionText);
        group.append(label);
      });
      answerArea.append(group);
    } else {
      const label = document.createElement("label");
      label.className = "number-label";
      label.htmlFor = `answer-${question.id}`;
      label.textContent = "Your answer";
      const input = document.createElement("input");
      input.id = `answer-${question.id}`;
      input.name = `question-${question.id}`;
      input.type = "number";
      input.step = "any";
      input.inputMode = "decimal";
      input.autocomplete = "off";
      input.value = answers[currentIndex] === null ? "" : answers[currentIndex];
      input.setAttribute("aria-label", `Answer for question ${currentIndex + 1}`);
      answerArea.append(label, input);
    }

    backButton.disabled = currentIndex === 0;
    nextButton.hidden = currentIndex === EXAM.questions.length - 1;
    submitButton.hidden = currentIndex !== EXAM.questions.length - 1;
    progressBar.style.width = `${((currentIndex + 1) / EXAM.questions.length) * 100}%`;
    progressTrack.setAttribute("aria-valuenow", String(Math.round(((currentIndex + 1) / EXAM.questions.length) * 100)));
    renderProgressDots();
  }

  function renderProgressDots() {
    progressDots.replaceChildren();
    EXAM.questions.forEach((question, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "progress-dot";
      button.textContent = String(index + 1);
      button.setAttribute("aria-label", `Go to question ${index + 1}${answers[index] !== null ? ", answered" : ", unanswered"}`);
      if (index === currentIndex) button.setAttribute("aria-current", "step");
      if (answers[index] !== null) button.classList.add("is-answered");
      button.addEventListener("click", () => {
        saveCurrentAnswer();
        currentIndex = index;
        renderQuestion();
      });
      progressDots.append(button);
    });
  }

  /* Module: countdown timer */
  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function updateTimer() {
    timerDisplay.textContent = formatTime(remainingSeconds);
    timerDisplay.classList.toggle("is-urgent", remainingSeconds <= 60);
  }

  function startTimer() {
    updateTimer();
    timerInterval = window.setInterval(() => {
      remainingSeconds -= 1;
      updateTimer();
      if (remainingSeconds <= 0) {
        window.clearInterval(timerInterval);
        timerInterval = null;
        saveCurrentAnswer();
        showResults(true);
      }
    }, 1000);
  }

  /* Module: scoring, review, and result screen */
  function formatAnswer(question, answer) {
    if (answer === null || answer === undefined || answer === "") return "Not answered";
    return question.type === "mcq" ? (question.options[answer] ?? "Not answered") : String(answer);
  }

  function isCorrect(question, answer) {
    if (answer === null || answer === undefined || answer === "") return false;
    if (question.type === "mcq") return answer === question.answer;
    const numericAnswer = Number(answer);
    return Number.isFinite(numericAnswer) && numericAnswer === Number(question.answer);
  }

  function showResults(timeRanOut) {
    if (submitted) return;
    submitted = true;
    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }

    let score = 0;
    const reviewList = document.getElementById("review-list");
    reviewList.replaceChildren();

    EXAM.questions.forEach((question, index) => {
      const correct = isCorrect(question, answers[index]);
      if (correct) score += question.marks;

      const item = document.createElement("li");
      item.className = `review-item ${correct ? "is-correct" : "is-wrong"}`;
      const heading = document.createElement("h4");
      heading.textContent = question.text;
      const result = document.createElement("p");
      result.className = "review-verdict";
      result.textContent = `${correct ? "✓ Correct" : "✗ Incorrect"} · Your answer: ${formatAnswer(question, answers[index])}`;
      item.append(heading, result);

      if (!correct) {
        const correctAnswer = document.createElement("p");
        correctAnswer.textContent = `Correct answer: ${formatAnswer(question, question.answer)}`;
        item.append(correctAnswer);
      }
      const explanation = document.createElement("p");
      explanation.className = "review-explanation";
      explanation.textContent = question.explanation;
      item.append(explanation);
      reviewList.append(item);
    });

    document.getElementById("result-name").textContent = studentName;
    document.getElementById("result-score").textContent = `${score} / ${EXAM.questions.reduce((total, question) => total + question.marks, 0)}`;
    const status = document.getElementById("result-status");
    status.textContent = timeRanOut ? "Time ran out. Your exam was submitted automatically." : "";
    status.hidden = !timeRanOut;

    examScreen.hidden = true;
    resultScreen.hidden = false;
    const resultTitle = document.getElementById("result-title");
    resultTitle.setAttribute("tabindex", "-1");
    resultTitle.focus();
  }

  /* Module: screen navigation and form events */
  startForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (EXAM.questions.length === 0) return;
    studentName = nameInput.value.trim();
    if (!studentName) {
      nameError.hidden = false;
      nameInput.setAttribute("aria-invalid", "true");
      nameInput.focus();
      return;
    }

    nameError.hidden = true;
    nameInput.removeAttribute("aria-invalid");
    startScreen.hidden = true;
    examScreen.hidden = false;
    renderQuestion();
    startTimer();
  });

  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim()) {
      nameError.hidden = true;
      nameInput.removeAttribute("aria-invalid");
    }
  });

  backButton.addEventListener("click", () => {
    saveCurrentAnswer();
    currentIndex -= 1;
    renderQuestion();
  });

  nextButton.addEventListener("click", () => {
    saveCurrentAnswer();
    currentIndex += 1;
    renderQuestion();
  });

  submitButton.addEventListener("click", () => {
    saveCurrentAnswer();
    if (answers.some((answer) => answer === null || answer === "")) {
      const confirmed = window.confirm("Some questions are unanswered. Submit your exam anyway?");
      if (!confirmed) return;
    }
    showResults(false);
  });

  document.getElementById("retake-button").addEventListener("click", () => {
    window.location.reload();
  });

  if (EXAM.questions.length === 0) {
    startForm.querySelector("button[type='submit']").disabled = true;
    nameError.textContent = "This exam has no questions yet.";
    nameError.hidden = false;
  }
})();
