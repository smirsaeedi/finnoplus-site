// ================================
// Resource Editor
// ================================
console.log("resourceEditor.js loaded");
let currentEditingResource = "";
let currentEditingCsv = "";

// ================================
// Edit Button Event
// ================================

document.addEventListener("click", async function(event) {

  const editButton =
  event.target.closest(".resource-edit-btn");

  if (!editButton) {
    return;
  }

  console.log("Edit button clicked");

  const tableName =
  editButton.dataset.resourceEdit;

  console.log("Table name:", tableName);

  await openResourceEditor(tableName);

});

// ================================
// Open Resource Editor
// ================================

async function openResourceEditor(tableName) {

  currentEditingResource =
  tableName;

  const resourcesFolder =
  await workspaceFolder.getDirectoryHandle("Resources");

  const fileHandle =
  await resourcesFolder.getFileHandle(tableName + ".csv");

  const file =
  await fileHandle.getFile();

  currentEditingCsv =
  await file.text();

  document.getElementById("resourceEditorTitle").textContent =
  "Edit " + tableName;

    buildResourceEditorTable(currentEditingCsv);

    const modal =
    document.getElementById("resourceEditorModal");

    console.log("Modal:", modal);

    modal.style.display =
    "flex";

}

// ================================
// Build Editor Table
// ================================

function buildResourceEditorTable(csvText) {

  const wrap =
  document.getElementById("resourceEditorTableWrap");

  let rows =
  csvText.trim().split("\n").map(function(row) {
    return row.split(",");
  });

  let headers =
  rows[0];

  let html =
  "<table class='resource-editor-table'>";

  rows.forEach(function(row, rowIndex) {

    html += "<tr>";

    row.forEach(function(cell, cellIndex) {

      let header =
      headers[cellIndex];

      if (rowIndex === 0) {

        html += `<th>${cell}</th>`;

      } else {

        let editable =
        header === "Resource ID" || header === "Resource Type"
        ? "false"
        : "true";

        let numericClass =
        isNumericResourceColumn(header)
        ? " numeric-resource-cell"
        : "";

        html +=
        `<td 
          contenteditable="${editable}" 
          class="${numericClass}"
          data-header="${header}"
        >${cell}</td>`;

      }

    });

    html += "</tr>";

  });

  html += "</table>";

  wrap.innerHTML =
  html;

}

// ================================
// Select Row
// ================================

document.addEventListener("click", function(event) {

  const row =
  event.target.closest(".resource-editor-table tr");

  if (!row || row.rowIndex === 0) {
    return;
  }

  document.querySelectorAll(".resource-editor-table tr").forEach(function(tr) {
    tr.classList.remove("selected-row");
  });

  row.classList.add("selected-row");

});

// ================================
// Add Row
// ================================

document.getElementById("addResourceRowBtn").addEventListener("click", function() {

  const table =
  document.querySelector(".resource-editor-table");

  if (!table) {
    return;
  }

  const headerRow =
  table.rows[0];

  const newRow =
  table.insertRow();

  for (let i = 0; i < headerRow.cells.length; i++) {

    const header =
    headerRow.cells[i].textContent.trim();

    const cell =
    newRow.insertCell();

    if (header === "Resource ID") {
      cell.textContent = generateUniqueResourceRowId(table);
      cell.contentEditable = "false";
    } else if (header === "Resource Type") {
      cell.textContent = getResourceTypeFromCurrentTable();
      cell.contentEditable = "false";
    } else {
      cell.textContent = "";
      cell.contentEditable = "true";
    }

    if (isNumericResourceColumn(header)) {
      cell.classList.add("numeric-resource-cell");
    }

    cell.dataset.header =
    header;

  }

});

// ================================
// Remove Selected Row
// ================================

document.getElementById("removeResourceRowBtn").addEventListener("click", function() {

  const selectedRow =
  document.querySelector(".resource-editor-table tr.selected-row");

  if (!selectedRow) {
    alert("Please select a row first.");
    return;
  }

  selectedRow.remove();

});

// ================================
// Reset Changes
// ================================

document.getElementById("resetResourceChangesBtn").addEventListener("click", function() {

  buildResourceEditorTable(currentEditingCsv);

});

// ================================
// Close Editor
// ================================

document.getElementById("closeResourceEditorBtn").addEventListener("click", function() {

  document.getElementById("resourceEditorModal").style.display =
  "none";

});

// ================================
// Save Changes
// ================================

document.getElementById("saveResourceChangesBtn").addEventListener("click", async function(event) {

  event.preventDefault();

  console.log("Save button clicked");

  const table =
  document.querySelector(".resource-editor-table");

  if (!table) {
    alert("No table found to save.");
    return;
  }

  let csvRows = [];

  for (let row of table.rows) {

    let cells = [];

    for (let cell of row.cells) {
      cells.push(cell.textContent.trim());
    }

    csvRows.push(cells.join(","));

  }

  let newCsvText =
  csvRows.join("\n") + "\n";

  document.getElementById("resourceEditorModal").style.display =
  "none";

  try {

    const resourcesFolder =
    await workspaceFolder.getDirectoryHandle("Resources");

    await writeTextFile(
      resourcesFolder,
      currentEditingResource + ".csv",
      newCsvText
    );

    currentEditingCsv =
    newCsvText;

    showSection("resourcesSection");

    await updateResourcesPage();

    showResourceSavedMessage(
      currentEditingResource
    );

  } catch(error) {

    console.error("Save failed:", error);

    alert("Unable to save changes.");

  }

});

function showResourceSavedMessage(tableName) {

  const grid =
  document.getElementById("resourceCardsGrid");

  if (!grid) {
    return;
  }

  const oldMessage =
  document.getElementById("resourceSavedMessage");

  if (oldMessage) {
    oldMessage.remove();
  }

  grid.insertAdjacentHTML(
    "beforebegin",
    `
    <div id="resourceSavedMessage" class="success-message">
      ✅ ${tableName} table is updated successfully.
    </div>
    `
  );

  setTimeout(function() {

    const message =
    document.getElementById("resourceSavedMessage");

    if (message) {
      message.remove();
    }

  }, 3000);

}

document.addEventListener(
  "keydown",
  function(event) {

    if (event.key === "Escape") {

      document.getElementById(
        "resourceEditorModal"
      ).style.display = "none";

    }

  }
);

function isNumericResourceColumn(header) {

  let numericHeaders = [
    "Unit Cost",
    "Hourly Rate",
    "Daily Rate",
    "Burden %",
    "Effective Rate",
    "Rate",
    "Total Cost"
  ];

  return numericHeaders.includes(header);

}

document.addEventListener(
  "input",
  function(event) {

    let cell =
    event.target.closest(".numeric-resource-cell");

    if (!cell) {
      return;
    }

    cell.textContent =
    cell.textContent.replace(/[^0-9.]/g, "");

  }
);

function generateUniqueResourceRowId(table) {

  let existingIds = [];

  for (let i = 1; i < table.rows.length; i++) {
    existingIds.push(
      table.rows[i].cells[0].textContent.trim()
    );
  }

  let newId = "";

  do {
    newId =
    Math.floor(1000 + Math.random() * 9000).toString();
  } while (existingIds.includes(newId));

  return newId;

}

function getResourceTypeFromCurrentTable() {

  const table =
  document.querySelector(".resource-editor-table");

  if (!table || table.rows.length < 2) {
    return "";
  }

  const headers =
  Array.from(table.rows[0].cells).map(function(cell) {
    return cell.textContent.trim();
  });

  const typeIndex =
  headers.indexOf("Resource Type");

  if (typeIndex === -1) {
    return "";
  }

  return table.rows[1].cells[typeIndex].textContent.trim();

}