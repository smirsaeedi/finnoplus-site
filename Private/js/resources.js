// ================================
// Resource Headers
// ================================
let resourceSortField = "date";
let resourceSortDirection = "desc";
let resourceFilters = [];

let resourceToDelete = null;

let deleteResourceModal =
document.getElementById("deleteResourceModal");

let deleteResourceTableName =
document.getElementById("deleteResourceTableName");

let deleteResourceTableId =
document.getElementById("deleteResourceTableId");

let deleteResourceTableDescription =
document.getElementById("deleteResourceTableDescription");

let confirmDeleteResourceBtn =
document.getElementById("confirmDeleteResourceBtn");

let cancelDeleteResourceBtn =
document.getElementById("cancelDeleteResourceBtn");

const resourceHeaders = {

  materials: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Unit",
    "Unit Cost",
    "Supplier",
    "Category",
    "Last Updated",
    "Notes"
  ],

  labour: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Hourly Rate",
    "Burden %",
    "Effective Rate",
    "Trade",
    "Availability",
    "Notes"
  ],

  equipment: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Hourly Rate",
    "Daily Rate",
    "Ownership",
    "Category",
    "Supplier",
    "Notes"
  ],

  subcontractors: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Unit",
    "Unit Cost",
    "Contact",
    "Phone",
    "Notes"
  ],

  services: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Unit",
    "Rate",
    "Provider",
    "Category",
    "Notes"
  ],

  suppliers: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Contact Person",
    "Phone",
    "Email",
    "Location",
    "Website",
    "Notes"
  ],

  assemblies: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Unit",
    "Assembly Cost",
    "Productivity",
    "Category",
    "Notes"
  ],

  crews: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Crew Size",
    "Hourly Cost",
    "Productivity",
    "Trade",
    "Notes"
  ],

  consumables: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Unit",
    "Unit Cost",
    "Supplier",
    "Category",
    "Notes"
  ],

  temporaryFacilities: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Unit",
    "Rental Cost",
    "Supplier",
    "Category",
    "Notes"
  ],

  transportation: [
    "Resource ID",
    "Resource Title",
    "Resource Type",
    "Unit",
    "Rate",
    "Provider",
    "Distance",
    "Notes"
  ]

};

// ================================
// Update Resources Page
// ================================

async function updateResourcesPage() {

  let grid =
  document.getElementById("resourceCardsGrid");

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

    let resourcesFolder =
    await workspaceFolder.getDirectoryHandle(
      "Resources",
      { create: true }
    );

    let csvFiles = [];

    for await (let entry of resourcesFolder.values()) {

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


    if (resourceSortField === "date") {

        csvFiles.sort(function(a, b) {

            if (resourceSortDirection === "asc") {
            return a.modified - b.modified;
            }

            return b.modified - a.modified;

        });

        }

        if (resourceSortField === "name") {

        csvFiles.sort(function(a, b) {

            if (resourceSortDirection === "asc") {
            return a.name.localeCompare(b.name);
            }

            return b.name.localeCompare(a.name);

        });

        }


    if (csvFiles.length === 0) {

      grid.innerHTML =
      "<p>No resource tables found.</p>";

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

      if (
        !resourceMatchesFilters(
            tableName,
            csvText,
            resourceFilters
        )
        ) {
        continue;
        }

      let metadata =
      await readResourceMetadata(
        resourcesFolder,
        tableName
      );

      let tableId =
metadata.id || "N/A";

let description =
metadata.description || "No description";

let lastModified =
formatResourceDateTime(
  fileInfo.modified
);

      let previewHtml =
      buildCsvPreview(csvText);

      let card =
      document.createElement("div");

      card.className =
      "resource-card";
card.innerHTML =
`<div class="resource-card-header">

    <h3>${tableName}</h3>

    <div class="resource-card-actions">

      <button
        class="resource-edit-btn"
        data-resource-edit="${tableName}"
        title="Edit"
      >
        ✏️
      </button>

      <button
        class="resource-delete-btn"
        data-resource-delete="${tableName}"
        title="Delete"
      >
        🗑
      </button>

    </div>

  </div>

<p class="resource-id">
  ID: ${tableId}
</p>

<p class="resource-description">
  ${description}
</p>

<p class="resource-date">
  Last modified: ${lastModified}
</p>

${previewHtml}`;

grid.append(card);

    }

  } catch(error) {

    console.error(error);

    grid.innerHTML =
    "<p>Error loading resources.</p>";

  }

}


// ================================
// Read Resource Metadata
// ================================

async function readResourceMetadata(
  resourcesFolder,
  tableName
) {

  try {

    let jsonHandle =
    await resourcesFolder.getFileHandle(
      tableName + ".json"
    );

    let jsonFile =
    await jsonHandle.getFile();

    let jsonText =
    await jsonFile.text();

    let metadata =
    JSON.parse(jsonText);

    return metadata;

  } catch(error) {

    return {};

  }

}


// ================================
// Build CSV Preview Table
// ================================

function buildCsvPreview(csvText) {

  if (!csvText || csvText.trim() === "") {

    return `
      <table class="resource-preview">
        <tr>
          <td>Empty table</td>
        </tr>
      </table>
    `;

  }

  let rows =
  csvText.trim().split("\n").slice(0, 4);

  let previewHtml =
  "<table class='resource-preview'>";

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
// Create Resource Table
// ================================

async function createResourceTable() {

  let nameInput =
  document.getElementById("resourceNameInput");

  let typeSelect =
  document.getElementById("resourceTypeSelect");

  let descriptionInput =
  document.getElementById("resourceDescriptionInput");

  let customHeadersInput =
  document.getElementById("customHeadersInput");

  let customHeadersField =
  document.getElementById("customHeadersField");

  let message =
  document.getElementById("resourceCreateMessage");

  if (!workspaceFolder) {

    message.textContent =
    "Please select FinnoPlus WD in Settings first.";

    return;

  }

  let tableName =
  nameInput.value.trim();

  let resourceType =
  typeSelect.value;

  let description =
  descriptionInput.value.trim();

  if (tableName === "") {

    message.textContent =
    "Please enter a resource table name.";

    return;

  }

  if (resourceType === "") {

    message.textContent =
    "Please select a resource type.";

    return;

  }

  let headers =
  getResourceHeaders(
    resourceType,
    customHeadersInput
  );

  if (!headers || headers.length === 0) {

    message.textContent =
    "Please enter valid custom headers.";

    return;

  }

  let safeFileName =
  sanitizeFileName(tableName);

  if (safeFileName === "") {

    message.textContent =
    "Please enter a valid file name.";

    return;

  }

  let csvFileName =
  safeFileName + ".csv";

  let jsonFileName =
  safeFileName + ".json";

  try {

    let resourcesFolder =
    await workspaceFolder.getDirectoryHandle(
      "Resources",
      { create: true }
    );

    let existing =
    await resourceFileExists(
      resourcesFolder,
      csvFileName
    );

    if (existing) {

      message.textContent =
      "A resource table with this name already exists.";

      return;

    }

let emptyRow =
headers.map(function(header) {

  if (header === "Resource ID") {
    return generateResourceRowId();
  }

  if (header === "Resource Type") {
    return resourceType;
  }

  return "";

}).join(",");

await writeTextFile(
  resourcesFolder,
  csvFileName,
  headers.join(",") + "\n" + emptyRow + "\n"
);

let tableId =
generateResourceTableId();

let metadata = {
  id: tableId,
  name: safeFileName,
      type: resourceType,
      description: description,
      headers: headers,
      version: "v1",
      createdBy: "Saeed",
      createdDate: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      rowCount: 1
    };

    await writeTextFile(
      resourcesFolder,
      jsonFileName,
      JSON.stringify(metadata, null, 2)
    );

    message.textContent =
    "Resource table created successfully.";

    clearResourceForm(
      nameInput,
      typeSelect,
      descriptionInput,
      customHeadersInput,
      customHeadersField
    );

    if (typeof closeResourceModal === "function") {
      closeResourceModal();
    }

    await updateDashboard();
    await updateResourcesPage();

  } catch(error) {

    console.error(error);

    message.textContent =
    "Could not create resource table.";

  }

}


// ================================
// Get Resource Headers
// ================================

function getResourceHeaders(
  resourceType,
  customHeadersInput
) {

  if (resourceType === "custom") {

    return customHeadersInput.value
      .split(",")
      .map(function(header) {
        return header.trim();
      })
      .filter(function(header) {
        return header !== "";
      });

  }

  return resourceHeaders[resourceType] || [];

}


// ================================
// Sanitize File Name
// ================================

function sanitizeFileName(fileName) {

  return fileName
    .replace(/[\\/:*?"<>|]/g, "")
    .trim();

}


// ================================
// Check If Resource File Exists
// ================================

async function resourceFileExists(
  folderHandle,
  fileName
) {

  try {

    await folderHandle.getFileHandle(fileName);

    return true;

  } catch(error) {

    return false;

  }

}


// ================================
// Write Text File
// ================================

async function writeTextFile(
  folderHandle,
  fileName,
  text
) {

  let fileHandle =
  await folderHandle.getFileHandle(
    fileName,
    { create: true }
  );

  let writable =
  await fileHandle.createWritable();

  await writable.write(text);

  await writable.close();

}


// ================================
// Clear Resource Form
// ================================

function clearResourceForm(
  nameInput,
  typeSelect,
  descriptionInput,
  customHeadersInput,
  customHeadersField
) {

  nameInput.value = "";
  typeSelect.value = "";
  descriptionInput.value = "";
  customHeadersInput.value = "";

  customHeadersField.style.display =
  "none";

}


// ================================
// Create Button Event
// ================================

let createResourceTableBtn =
document.getElementById("createResourceTableBtn");

if (createResourceTableBtn) {

  createResourceTableBtn.addEventListener(
    "click",
    createResourceTable
  );

}


let sortResourcesByDateBtn =
document.getElementById("sortResourcesByDateBtn");

let sortResourcesByNameBtn =
document.getElementById("sortResourcesByNameBtn");

if (sortResourcesByDateBtn) {

  sortResourcesByDateBtn.addEventListener(
    "click",
    async function() {

      if (resourceSortField === "date") {
        resourceSortDirection =
        resourceSortDirection === "asc" ? "desc" : "asc";
      } else {
        resourceSortField = "date";
        resourceSortDirection = "desc";
      }

      await updateResourcesPage();

    }
  );

}

if (sortResourcesByNameBtn) {

  sortResourcesByNameBtn.addEventListener(
    "click",
    async function() {

      if (resourceSortField === "name") {
        resourceSortDirection =
        resourceSortDirection === "asc" ? "desc" : "asc";
      } else {
        resourceSortField = "name";
        resourceSortDirection = "asc";
      }

      await updateResourcesPage();

    }
  );

}





function showSection(sectionId) {

  document.querySelectorAll(".page-section").forEach(function(section) {
    section.classList.remove("active-section");
  });

  document.getElementById(sectionId).classList.add("active-section");

  document.querySelectorAll(".nav-item").forEach(function(item) {
    item.classList.remove("active");
  });

  document.querySelector(`[data-section="${sectionId}"]`).classList.add("active");

}

function getResourceFiltersFromPage() {

  let rows =
  document.querySelectorAll(".resource-filter-row");

  let filters = [];

  rows.forEach(function(row) {

    let input =
    row.querySelector(".resource-filter-input");

    let field =
    row.querySelector(".resource-filter-field");

    let word =
    input.value.trim().toLowerCase();

    if (word !== "") {
      filters.push({
        word: word,
        field: field.value
      });
    }

  });

  return filters;

}

function resourceMatchesFilters(tableName, csvText, filters) {

  if (filters.length === 0) {
    return true;
  }

  let rows =
  csvText.trim().split("\n");

  let dataRows =
  rows.slice(1);

  return filters.every(function(filter) {

    if (filter.field === "tableName") {
      return tableName.toLowerCase().includes(filter.word);
    }

    if (filter.field === "firstColumn") {

      return dataRows.some(function(row) {

        let cells =
        row.split(",");

        let firstColumn =
        cells[0] || "";

        return firstColumn.toLowerCase().includes(filter.word);

      });

    }

    if (filter.field === "notes") {

      return dataRows.some(function(row) {

        let cells =
        row.split(",");

        let lastColumn =
        cells[cells.length - 1] || "";

        return lastColumn.toLowerCase().includes(filter.word);

      });

    }

    return true;

  });

}

let applyResourceFilterBtn =
document.getElementById("applyResourceFilterBtn");

if (applyResourceFilterBtn) {

  applyResourceFilterBtn.addEventListener(
    "click",
    async function() {

      resourceFilters =
      getResourceFiltersFromPage();

      

      await updateResourcesPage();

    }
  );

}

function addEmptyResourceFilterRow() {

  let container =
  document.getElementById("resourceFilterRows");

  let newRow =
  document.createElement("div");

  newRow.className =
  "resource-filter-row";

  newRow.innerHTML =
  `<input class="resource-filter-input" placeholder="Filter word">

   <select class="resource-filter-field">
     <option value="tableName">Table Name</option>
     <option value="firstColumn">First Column</option>
     <option value="notes">Notes</option>
   </select>

    <button class="add-resource-filter-btn" type="button">
         ➕
    </button>

    <button class="remove-resource-filter-btn" type="button">
         🗑
    </button>`

    container.append(newRow);

    updateFilterDeleteButtons();

}

document.addEventListener("click", async function(event) {

  let removeButton =
  event.target.closest(".remove-resource-filter-btn");

  if (!removeButton) {
    return;
  }

  let row =
  removeButton.closest(".resource-filter-row");

    let filterRows =
    document.querySelectorAll(".resource-filter-row");

    if (filterRows.length <= 1) {
    return;
    }

    row.remove();

    updateFilterDeleteButtons();

    resourceFilters =
        getResourceFiltersFromPage();

  await updateResourcesPage();

});

document.addEventListener(
  "click",
  function(event) {

    const addButton =
    event.target.closest(
      ".add-resource-filter-btn"
    );

    if (!addButton) {
      return;
    }

    addEmptyResourceFilterRow();

  }
);

function updateFilterDeleteButtons() {
  let filterRows =
  document.querySelectorAll(".resource-filter-row");

  filterRows.forEach(function(row, index) {
    let deleteButton =
    row.querySelector(".remove-resource-filter-btn");

    if (!deleteButton) return;

    if (index === 0) {
      deleteButton.style.display = "none";
    } else {
      deleteButton.style.display = "inline-block";
    }
  });
}

document.addEventListener(
  "click",
  async function(event) {

    let deleteBtn =
    event.target.closest(".resource-delete-btn");

    if (!deleteBtn) {
      return;
    }

    resourceToDelete =
    deleteBtn.dataset.resourceDelete;

    let resourcesFolder =
    await workspaceFolder.getDirectoryHandle("Resources");

 let metadata =
await readResourceMetadata(
  resourcesFolder,
  resourceToDelete
);

    deleteResourceTableName.textContent =
    resourceToDelete;

    deleteResourceTableId.textContent =
    metadata?.id || "N/A";

    deleteResourceTableDescription.textContent =
    metadata?.description || "No description";

    deleteResourceModal.classList.add("active");

  }
);

async function deleteResourceTable(tableName) {

  let resourcesFolder =
  await workspaceFolder.getDirectoryHandle(
    "Resources"
  );

  await resourcesFolder.removeEntry(
    tableName + ".csv"
  );

  try {

    await resourcesFolder.removeEntry(
      tableName + ".json"
    );

  } catch(error) {

    console.log(
      "Resource metadata file not found."
    );

  }

}

if (cancelDeleteResourceBtn) {

  cancelDeleteResourceBtn.addEventListener(
    "click",
    function() {

      resourceToDelete = null;

      deleteResourceModal.classList.remove(
        "active"
      );

    }
  );

}


if (confirmDeleteResourceBtn) {

  confirmDeleteResourceBtn.addEventListener(
    "click",
    async function() {

      if (!resourceToDelete) {
        return;
      }

      try {

        await deleteResourceTable(
          resourceToDelete
        );

        deleteResourceModal.classList.remove(
          "active"
        );

        resourceToDelete = null;

        await updateDashboard();

        await updateResourcesPage();

      } catch(error) {

        console.error(error);

        alert(
          "Could not delete resource table."
        );

      }

    }
  );

}

function generateResourceTableId() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateResourceRowId() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function formatResourceDateTime(timestamp) {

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
