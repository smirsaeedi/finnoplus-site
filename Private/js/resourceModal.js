// ================================
// Resource Modal
// ================================

let resourceTypeSelect =
document.getElementById("resourceTypeSelect");

let customHeadersField =
document.getElementById("customHeadersField");

let openResourceModalBtn =
document.getElementById("openResourceModalBtn");

let resourceModal =
document.getElementById("resourceModal");

let closeResourceModalBtn =
document.getElementById("closeResourceModalBtn");

let cancelResourceModalBtn =
document.getElementById("cancelResourceModalBtn");


// ================================
// Show / Hide Custom Headers
// ================================

if (resourceTypeSelect) {

  resourceTypeSelect.addEventListener(
    "change",
    function() {

      if (resourceTypeSelect.value === "custom") {

        customHeadersField.style.display =
        "flex";

      } else {

        customHeadersField.style.display =
        "none";

      }

    }
  );

}


// ================================
// Open Modal
// ================================

if (openResourceModalBtn) {

  openResourceModalBtn.addEventListener(
    "click",
    function() {

      resourceModal.classList.add(
        "active"
      );

    }
  );

}


// ================================
// Close Modal Buttons
// ================================

if (closeResourceModalBtn) {

  closeResourceModalBtn.addEventListener(
    "click",
    closeResourceModal
  );

}

if (cancelResourceModalBtn) {

  cancelResourceModalBtn.addEventListener(
    "click",
    closeResourceModal
  );

}


// ================================
// Close Modal Function
// ================================

function closeResourceModal() {

  resourceModal.classList.remove(
    "active"
  );

}