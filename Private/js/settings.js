// ================================
// Settings
// ================================

let defaultMarkupInput =
document.getElementById("defaultMarkup");

let defaultContingencyInput =
document.getElementById("defaultContingency");

let saveSettingsBtn =
document.getElementById("saveSettingsBtn");


// ================================
// Load Saved Settings
// ================================

function loadSettings() {

  let savedMarkup =
  localStorage.getItem("defaultMarkup");

  let savedContingency =
  localStorage.getItem("defaultContingency");

  if (savedMarkup !== null && defaultMarkupInput) {
    defaultMarkupInput.value =
    savedMarkup;
  }

  if (savedContingency !== null && defaultContingencyInput) {
    defaultContingencyInput.value =
    savedContingency;
  }

}


// ================================
// Save Settings
// ================================

function saveSettings() {

  if (defaultMarkupInput) {
    localStorage.setItem(
      "defaultMarkup",
      defaultMarkupInput.value
    );
  }

  if (defaultContingencyInput) {
    localStorage.setItem(
      "defaultContingency",
      defaultContingencyInput.value
    );
  }

  console.log("Settings saved.");

}


// ================================
// Save Button Event
// ================================

if (saveSettingsBtn) {

  saveSettingsBtn.addEventListener(
    "click",
    saveSettings
  );

}