const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalize(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isVisible(el) {
  const style = window.getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    rect.width > 0 &&
    rect.height > 0
  );
}

function candidateElements() {
  return Array.from(
    document.querySelectorAll(
      "button, a, [role='button'], input[type='button'], input[type='submit'], label"
    )
  ).filter(isVisible);
}

function findByText(options) {
  const normalizedOptions = options.map(normalize);

  return candidateElements().find((el) => {
    const text = normalize(el.innerText || el.value || el.textContent);
    return normalizedOptions.some((option) => text.includes(option));
  });
}

async function clickByText(options, stepName) {
  for (let i = 0; i < 20; i += 1) {
    const el = findByText(options);
    if (el) {
      el.click();
      return { ok: true, message: `Clicked ${stepName}` };
    }
    await wait(500);
  }

  return { ok: false, message: `Could not find ${stepName}` };
}

async function runFlow() {
  const firstContinue = await clickByText(
    ["participar", "entrar", "continuar", "ir al concurso"],
    "contest button"
  );
  if (!firstContinue.ok) return firstContinue;

  await wait(700);

  const answer = await clickByText(["juego de tronos"], "answer option");
  if (!answer.ok) return answer;

  await wait(600);

  const continueAfterQuestion = await clickByText(
    ["continuar", "siguiente", "enviar"],
    "continue after question"
  );
  if (!continueAfterQuestion.ok) return continueAfterQuestion;

  await wait(800);

  const continueAfterData = await clickByText(
    ["continuar", "siguiente", "enviar", "finalizar", "participar"],
    "continue after personal data"
  );
  if (!continueAfterData.ok) return continueAfterData;

  return { ok: true, message: "Automation finished successfully." };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "RUN_CONTEST_AUTOMATION") return;

  runFlow().then(sendResponse);
  return true;
});
