const firstSlide = document.querySelector("#slide-one");
const secondSlide = document.querySelector("#slide-two");
const yesButton = document.querySelector("#yes-button");
const noButton = document.querySelector("#no-button");
const buttonStage = document.querySelector(".button-stage");
const envelopeButton = document.querySelector("#envelope-button");
const letterExperience = document.querySelector(".letter-experience");
const apologyLetter = document.querySelector("#apology-letter");
const instruction = document.querySelector("#envelope-instruction");
const backButton = document.querySelector("#back-button");
const letterWritingStatus = document.querySelector("#letter-writing-status");
const letterParagraphs = [...apologyLetter.querySelectorAll("p")];
const letterText = letterParagraphs.map((paragraph) => Array.from(paragraph.textContent));
const writingCursor = document.createElement("span");
let letterRevealTimer;
let letterPreparationTimer;
let letterWritingTimer;

writingCursor.className = "writing-cursor";
writingCursor.setAttribute("aria-hidden", "true");

function typeLetterCharacter(paragraphIndex = 0, characterIndex = 0) {
  if (paragraphIndex >= letterParagraphs.length) {
    writingCursor.remove();
    apologyLetter.classList.remove("is-writing");
    return;
  }

  const paragraph = letterParagraphs[paragraphIndex];
  const characters = letterText[paragraphIndex];
  if (characterIndex >= characters.length) {
    const nextParagraphIndex = paragraphIndex + 1;
    if (nextParagraphIndex >= letterParagraphs.length) {
      typeLetterCharacter(nextParagraphIndex);
      return;
    }

    writingCursor.remove();
    letterParagraphs[nextParagraphIndex].append(writingCursor);
    letterWritingTimer = window.setTimeout(() => typeLetterCharacter(nextParagraphIndex), 230);
    return;
  }

  writingCursor.remove();
  paragraph.append(document.createTextNode(characters[characterIndex]));
  paragraph.append(writingCursor);
  const character = characters[characterIndex];
  const pause = /[,.!?]/u.test(character) ? 145 : 42;
  letterWritingTimer = window.setTimeout(
    () => typeLetterCharacter(paragraphIndex, characterIndex + 1),
    pause
  );
}

function resetLetterWriting() {
  window.clearTimeout(letterPreparationTimer);
  window.clearTimeout(letterWritingTimer);
  letterParagraphs.forEach((paragraph) => paragraph.replaceChildren());
  writingCursor.remove();
  letterWritingStatus.hidden = false;
  apologyLetter.classList.remove("is-preparing", "is-writing");
}

resetLetterWriting();

function showSlide(activeSlide, inactiveSlide) {
  activeSlide.classList.add("is-active");
  activeSlide.setAttribute("aria-hidden", "false");
  inactiveSlide.classList.remove("is-active");
  inactiveSlide.setAttribute("aria-hidden", "true");
}

yesButton.addEventListener("click", () => showSlide(secondSlide, firstSlide));

function escapeNoButton() {
  const stageRect = buttonStage.getBoundingClientRect();
  const buttonRect = noButton.getBoundingClientRect();
  const yesRect = yesButton.getBoundingClientRect();
  const inset = 4;
  const maxX = Math.max(inset, stageRect.width - buttonRect.width - inset);
  const maxY = Math.max(inset, stageRect.height - buttonRect.height - inset);
  const yesBounds = {
    left: yesRect.left - stageRect.left - buttonRect.width * 0.15,
    right: yesRect.right - stageRect.left + buttonRect.width * 0.15,
    top: yesRect.top - stageRect.top - buttonRect.height * 0.15,
    bottom: yesRect.bottom - stageRect.top + buttonRect.height * 0.15
  };

  let destination = { x: maxX, y: maxY };
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const candidate = {
      x: inset + Math.random() * Math.max(0, maxX - inset),
      y: inset + Math.random() * Math.max(0, maxY - inset)
    };
    const overlapsYes = candidate.x < yesBounds.right
      && candidate.x + buttonRect.width > yesBounds.left
      && candidate.y < yesBounds.bottom
      && candidate.y + buttonRect.height > yesBounds.top;
    if (!overlapsYes) {
      destination = candidate;
      break;
    }
  }

  noButton.style.left = `${destination.x}px`;
  noButton.style.right = "auto";
  noButton.style.top = `${destination.y}px`;
  noButton.style.transform = "none";
}

noButton.addEventListener("pointerenter", escapeNoButton);
noButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  escapeNoButton();
});
noButton.addEventListener("focus", escapeNoButton);
noButton.addEventListener("click", (event) => {
  event.preventDefault();
  escapeNoButton();
});

envelopeButton.addEventListener("click", () => {
  if (envelopeButton.classList.contains("is-opening") || envelopeButton.classList.contains("is-open")) return;
  envelopeButton.classList.add("is-opening");
  instruction.textContent = "Something from my heart is inside...";
  letterRevealTimer = window.setTimeout(() => {
    envelopeButton.classList.remove("is-opening");
    envelopeButton.classList.add("is-open");
    letterExperience.classList.add("is-open");
    apologyLetter.classList.add("is-preparing");
    instruction.textContent = "A little message, just for you ♡";
    apologyLetter.setAttribute("aria-hidden", "false");
    letterPreparationTimer = window.setTimeout(() => {
      letterWritingStatus.hidden = true;
      apologyLetter.classList.remove("is-preparing");
      apologyLetter.classList.add("is-writing");
      letterParagraphs[0].append(writingCursor);
      typeLetterCharacter();
    }, 850);
  }, 1050);
  envelopeButton.setAttribute("aria-expanded", "true");
});

backButton.addEventListener("click", () => {
  window.clearTimeout(letterRevealTimer);
  resetLetterWriting();
  envelopeButton.classList.remove("is-opening");
  envelopeButton.classList.remove("is-open");
  letterExperience.classList.remove("is-open");
  envelopeButton.setAttribute("aria-expanded", "false");
  apologyLetter.setAttribute("aria-hidden", "true");
  instruction.textContent = "A little message for you...";
  showSlide(firstSlide, secondSlide);
});

window.addEventListener("resize", () => {
  if (noButton.style.left) escapeNoButton();
});
