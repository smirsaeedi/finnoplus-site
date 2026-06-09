// ================================
// Works Modal
// ================================

let openWorkModalBtn =
document.getElementById("openWorkModalBtn");

let workModal =
document.getElementById("workModal");

let closeWorkModalBtn =
document.getElementById("closeWorkModalBtn");

let cancelWorkModalBtn =
document.getElementById("cancelWorkModalBtn");


// ================================
// Open Work Modal
// ================================

if (openWorkModalBtn) {

  openWorkModalBtn.addEventListener(
    "click",
    function() {

      workModal.classList.add("active");

    }
  );

}


// ================================
// Close Work Modal Buttons
// ================================

if (closeWorkModalBtn) {

  closeWorkModalBtn.addEventListener(
    "click",
    closeWorkModal
  );

}

if (cancelWorkModalBtn) {

  cancelWorkModalBtn.addEventListener(
    "click",
    closeWorkModal
  );

}



// ================================
// Close Work Modal Function
// ================================

function closeWorkModal() {

  workModal.classList.remove("active");

}