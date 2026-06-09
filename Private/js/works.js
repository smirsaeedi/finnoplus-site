// ================================
// Works Page Settings
// ================================

let workSortField = "date";
let workSortDirection = "desc";

const workHeaders = [
  "Resource ID",
  "Resource Name",
  "Unit",
  "Unit Cost",
  "Required Quantity",
  "Total Cost"
];

let workToDelete = null;

let deleteWorkModal =
document.getElementById("deleteWorkModal");

let deleteWorkMessage =
document.getElementById("deleteWorkMessage");

let confirmDeleteWorkBtn =
document.getElementById("confirmDeleteWorkBtn");

let cancelDeleteWorkBtn =
document.getElementById("cancelDeleteWorkBtn");

// ================================
// Update Works Page
// ================================

async function updateWorksPage() {

  let grid =
  document.getElementById("workCardsGrid");

  if (!grid) {
    return;
  }

  grid.innerHTML = "";

  if (!workspaceFolder) {
    grid.innerHTML =
    "<p>Please select FinnoPlus WD in Settings first.</p>";
    return;
  }

  try {

    let worksFolder =
    await workspaceFolder.getDirectoryHandle(
      "Works",
      { create: true }
    );

    let csvFiles = [];

    for await (let entry of worksFolder.values()) {

      if (
        entry.kind === "file" &&
        entry.name.toLowerCase().endsWith(".csv")
      ) {

        let file =
        await entry.getFile();

        csvFiles.push({
          handle: entry,
          name: entry.name,
          modified: file.lastModified
        });

      }

    }

    sortWorkFiles(csvFiles);

    if (csvFiles.length === 0) {
      grid.innerHTML =
      "<p>No work tables found.</p>";
      return;
    }

    for (let fileInfo of csvFiles) {

      let fileHandle =
      fileInfo.handle;

      let file =
      await fileHandle.getFile();

      let csvText =
      await file.text();

      let tableName =
      fileHandle.name.replace(/\.csv$/i, "");

      let metadata =
      await getWorkMetadata(worksFolder, tableName);

      let tableId =
      metadata?.id || "N/A";

      let description =
      metadata?.description || "No description";

      let lastModified =
      formatWorkDateTime(fileInfo.modified);

      let previewHtml =
      buildWorkCsvPreview(csvText);

      let card =
      document.createElement("div");

      card.className =
      "work-card";

      card.innerHTML =
    `<div class="work-card-header">

    <h3>${tableName}</h3>

    <div class="work-card-actions">

        <button class="work-edit-btn" data-work-edit="${tableName}" title="Edit">✏️</button>

        <button class="work-delete-btn" data-work-delete="${tableName}" title="Delete">🗑</button>

    </div>

    </div>

    <p class="work-id">
    ID: ${tableId}
    </p>

    <p class="work-description">
    ${description}
    </p>

    <p class="work-date">
    Last modified: ${lastModified}
    </p>

    ${previewHtml}`;

      grid.append(card);

    }

  } catch(error) {

    console.error(error);

    grid.innerHTML =
    "<p>Error loading works.</p>";

  }

}

document.addEventListener(
  "click",
  async function(event) {

    let deleteBtn =
    event.target.closest(".work-delete-btn");

    if (!deleteBtn) {
      return;
    }

    workToDelete =
    deleteBtn.dataset.workDelete;

    let workTableName =
    document.getElementById("deleteWorkTableName");

    let workTableId =
    document.getElementById("deleteWorkTableId");

    let workTableDescription =
    document.getElementById("deleteWorkTableDescription");

    let worksFolder =
    await workspaceFolder.getDirectoryHandle("Works");

    let metadata =
    await getWorkMetadata(worksFolder, workToDelete);

    workTableName.textContent =
    workToDelete;

    workTableId.textContent =
    metadata?.id || "N/A";

    workTableDescription.textContent =
    metadata?.description || "No description";

    deleteWorkModal.classList.add("active");

  }
);


// ================================
// Sort Work Files
// ================================

function sortWorkFiles(csvFiles) {

  if (workSortField === "date") {

    csvFiles.sort(function(a, b) {

      if (workSortDirection === "asc") {
        return a.modified - b.modified;
      }

      return b.modified - a.modified;

    });

  }

  if (workSortField === "name") {

    csvFiles.sort(function(a, b) {

      if (workSortDirection === "asc") {
        return a.name.localeCompare(b.name);
      }

      return b.name.localeCompare(a.name);

    });

  }

}





// ================================
// Format Last Modified Date
// ================================

function formatWorkDate(timestamp) {

  let date =
  new Date(timestamp);

  return date.toLocaleDateString(
    "en-CA",
    {
      year: "numeric",
      month: "short",
      day: "numeric"
    }
  );

}


// ================================
// Build Work CSV Preview
// ================================

function buildWorkCsvPreview(csvText) {

  if (!csvText || csvText.trim() === "") {

    return `
      <table class="work-preview">
        <tr>
          <td>Empty table</td>
        </tr>
      </table>
    `;

  }

  let rows =
  csvText.trim().split("\n").slice(0, 4);

  let previewHtml =
  "<table class='work-preview'>";

  rows.forEach(function(row, index) {

    let cells =
    row.split(",");

    previewHtml += "<tr>";

    cells.slice(0, 4).forEach(function(cell) {

      let cleanCell =
      cell.trim();

      if (index === 0) {
        previewHtml +=
        "<th>" + cleanCell + "</th>";
      } else {
        previewHtml +=
        "<td>" + cleanCell + "</td>";
      }

    });

    previewHtml += "</tr>";

  });

  previewHtml += "</table>";

  return previewHtml;

}


// ================================
// Create Work Table
// ================================

async function createWorkTable() {

  let nameInput =
  document.getElementById("workNameInput");

  let descriptionInput =
  document.getElementById("workDescriptionInput");

  let message =
  document.getElementById("workCreateMessage");

  if (!workspaceFolder) {

    message.textContent =
    "Please select FinnoPlus WD in Settings first.";

    return;

  }

  let tableName =
  nameInput.value.trim();

  let description =
  descriptionInput.value.trim();

  if (tableName === "") {

    message.textContent =
    "Please enter a work table name.";

    return;

  }

  let safeFileName =
  sanitizeFileName(tableName);

  let csvFileName =
  safeFileName + ".csv";

  let jsonFileName =
  safeFileName + ".json";

  try {

    let worksFolder =
    await workspaceFolder.getDirectoryHandle(
      "Works",
      { create: true }
    );

    let existing =
    await resourceFileExists(
      worksFolder,
      csvFileName
    );

    if (existing) {

      message.textContent =
      "A work table with this name already exists.";

      return;

    }

    let tableId =
    generateWorkTableId();

    let emptyRow =
    [
    "",
    "",
    "",
    "",
    "",
    ""
    ].join(",");

    await writeTextFile(
      worksFolder,
      csvFileName,
      workHeaders.join(",") + "\n" + emptyRow + "\n"
    );

    let metadata = {
        id: tableId,
        name: safeFileName,
        type: "work",
        description: description,
        headers: workHeaders,
        version: "v1",
        createdBy: "Saeed",
        createdDate: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        rowCount: 1
    };

    await writeTextFile(
      worksFolder,
      jsonFileName,
      JSON.stringify(metadata, null, 2)
    );

    message.textContent =
    "Work table created successfully.";

    nameInput.value = "";
    descriptionInput.value = "";

    if (typeof closeWorkModal === "function") {
      closeWorkModal();
    }

    await updateDashboard();
    await updateWorksPage();

  } catch(error) {

    console.error(error);

    message.textContent =
    "Could not create work table.";

  }

}


// ================================
// Sort Works By Date
// ================================

let sortWorksByDateBtn =
document.getElementById("sortWorksByDateBtn");

if (sortWorksByDateBtn) {

  sortWorksByDateBtn.addEventListener(
    "click",
    async function() {

      if (workSortField === "date") {
        workSortDirection =
        workSortDirection === "asc" ? "desc" : "asc";
      } else {
        workSortField = "date";
        workSortDirection = "desc";
      }

      await updateWorksPage();

    }
  );

}


// ================================
// Sort Works By Name
// ================================

let sortWorksByNameBtn =
document.getElementById("sortWorksByNameBtn");

if (sortWorksByNameBtn) {

  sortWorksByNameBtn.addEventListener(
    "click",
    async function() {

      if (workSortField === "name") {
        workSortDirection =
        workSortDirection === "asc" ? "desc" : "asc";
      } else {
        workSortField = "name";
        workSortDirection = "asc";
      }

      await updateWorksPage();

    }
  );

}


// ================================
// Create Work Button Event
// ================================

let createWorkTableBtn =
document.getElementById("createWorkTableBtn");

if (createWorkTableBtn) {

  createWorkTableBtn.addEventListener(
    "click",
    createWorkTable
  );

}

function generateWorkTableId() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}


async function getWorkMetadata(worksFolder, tableName) {
  try {
    let jsonHandle =
    await worksFolder.getFileHandle(tableName + ".json");

    let jsonFile =
    await jsonHandle.getFile();

    let jsonText =
    await jsonFile.text();

    return JSON.parse(jsonText);
  } catch(error) {
    return null;
  }
}

function formatWorkDateTime(timestamp) {
  let date =
  new Date(timestamp);

  let now =
  new Date();

  let isToday =
  date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString(
      "en-CA",
      {
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  }

  return date.toLocaleDateString(
    "en-CA",
    {
      year: "numeric",
      month: "short",
      day: "numeric"
    }
  );
}

// ================================
// Delete Work Table
// ================================

async function deleteWorkTable(
  tableName
) {

  let worksFolder =
  await workspaceFolder.getDirectoryHandle(
    "Works"
  );

  await worksFolder.removeEntry(
    tableName + ".csv"
  );

  try {

    await worksFolder.removeEntry(
      tableName + ".json"
    );

  } catch(error) {

    console.log(
      "Metadata file not found."
    );

  }

}


// ================================
// Cancel Delete
// ================================

if (cancelDeleteWorkBtn) {

  cancelDeleteWorkBtn.addEventListener(
    "click",
    function() {

      workToDelete = null;

      deleteWorkModal.classList.remove(
        "active"
      );

    }
  );

}


// ================================
// Confirm Delete
// ================================

if (confirmDeleteWorkBtn) {

  confirmDeleteWorkBtn.addEventListener(
    "click",
    async function() {

      if (!workToDelete) {
        return;
      }

      try {

        await deleteWorkTable(
          workToDelete
        );

        deleteWorkModal.classList.remove(
          "active"
        );

        workToDelete = null;

        await updateDashboard();

        await updateWorksPage();

      } catch(error) {

        console.error(error);

        alert(
          "Could not delete work table."
        );

      }

    }
  );

}