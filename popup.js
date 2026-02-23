const runButton = document.getElementById("run");
const status = document.getElementById("status");

const api = typeof browser !== "undefined" ? browser : chrome;

runButton.addEventListener("click", async () => {
  status.textContent = "Running...";

  try {
    const tabs = await api.tabs.query({ active: true, currentWindow: true });
    const tab = tabs?.[0];

    if (!tab?.id) {
      status.textContent = "Could not find active tab.";
      return;
    }

    const response = await api.tabs.sendMessage(tab.id, {
      type: "RUN_CONTEST_AUTOMATION"
    });

    status.textContent = response?.message || "Done.";
  } catch (_error) {
    status.textContent = "Could not contact page. Reload the tab and try again.";
  }
});
