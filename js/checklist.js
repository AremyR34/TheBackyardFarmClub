// "What to Bring" checklist. Ticks are saved on the visitor's own device.

const CHECKLIST_KEY = "farmclub-checklist";
const checklistBoxes = [
  ...document.querySelectorAll('#bring-list input[type="checkbox"]'),
];
const checklistProgress = document.getElementById("bring-progress");

function loadChecklist() {
  let packed = [];
  try {
    packed = JSON.parse(readSaved(CHECKLIST_KEY)) || [];
  } catch {
    // Saved data was damaged; start with an empty list
  }
  for (const box of checklistBoxes) box.checked = packed.includes(box.value);
}

function showChecklistProgress() {
  const done = checklistBoxes.filter((box) => box.checked).length;
  const total = checklistBoxes.length;
  checklistProgress.textContent =
    done === total
      ? t("All packed. See you at the farm! 🐔")
      : t("{done} of {total} packed")
          .replace("{done}", done)
          .replace("{total}", total);
}

function updateChecklist() {
  const packed = checklistBoxes
    .filter((box) => box.checked)
    .map((box) => box.value);
  save(CHECKLIST_KEY, JSON.stringify(packed));
  showChecklistProgress();
}

document
  .getElementById("bring-list")
  .addEventListener("change", updateChecklist);

document.getElementById("bring-reset").addEventListener("click", () => {
  for (const box of checklistBoxes) box.checked = false;
  updateChecklist();
});

document.addEventListener("languagechange", showChecklistProgress);

loadChecklist();
showChecklistProgress();
document.getElementById("bring-footer").hidden = false;
