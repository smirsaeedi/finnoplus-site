// ================================
// Dashboard Folder Reader
// ================================

async function updateDashboard() {

  if (!workspaceFolder) {
    console.log("No FinnoPlus WD selected yet.");
    return;
  }

  const dashboardFolders = [
    { folderName: "Resources", countId: "resourceCount", filesId: "resourceFiles" },
    { folderName: "Works", countId: "workCount", filesId: "workFiles" },
    { folderName: "Projects", countId: "projectCount", filesId: "projectFiles" },
    { folderName: "Portfolios", countId: "portfolioCount", filesId: "portfolioFiles" },
    { folderName: "Reports", countId: "reportCount", filesId: "reportFiles" }
  ];

  for (let item of dashboardFolders) {
    await updateDashboardCard(item);
  }

}


async function updateDashboardCard(item) {

  let countElement =
  document.getElementById(item.countId);

  let filesElement =
  document.getElementById(item.filesId);

  if (!countElement || !filesElement) {
    return;
  }

  filesElement.innerHTML = "";

  try {

    let folderHandle =
    await workspaceFolder.getDirectoryHandle(item.folderName);

    let csvFiles = [];

    for await (let entry of folderHandle.values()) {

      if (
        entry.kind === "file" &&
        entry.name.toLowerCase().endsWith(".csv")
      ) {

        let file =
        await entry.getFile();

        let tableName =
        entry.name.replace(/\.csv$/i, "");

        let metadata =
        await readDashboardMetadata(folderHandle, tableName);

        csvFiles.push({
          name: tableName,
          description: metadata.description || "No description",
          modified: file.lastModified
        });

      }

    }

    countElement.textContent =
    csvFiles.length + " Tables";

    csvFiles.sort(function(a, b) {
      return b.modified - a.modified;
    });

    if (csvFiles.length === 0) {
      filesElement.innerHTML =
      `<div class="empty-dashboard-message">No tables found</div>`;
      return;
    }

    for (let fileInfo of csvFiles) {

      let fileDiv =
      document.createElement("div");

      fileDiv.className =
      "dashboard-mini-card";

      fileDiv.innerHTML =
      `<h4>${fileInfo.name}</h4>
       <p>${fileInfo.description}</p>
       <span>${formatDashboardDate(fileInfo.modified)}</span>`;

      filesElement.append(fileDiv);

    }

  } catch(error) {

    countElement.textContent =
    "0 Tables";

    filesElement.innerHTML =
    `<div class="empty-dashboard-message">Folder not found</div>`;

  }

}


async function readDashboardMetadata(folderHandle, tableName) {

  try {

    let jsonHandle =
    await folderHandle.getFileHandle(tableName + ".json");

    let jsonFile =
    await jsonHandle.getFile();

    let jsonText =
    await jsonFile.text();

    return JSON.parse(jsonText);

  } catch(error) {

    return {};

  }

}


function formatDashboardDate(timestamp) {

  let modifiedDate =
  new Date(timestamp);

  let today =
  new Date();

  let isToday =
  modifiedDate.toDateString() === today.toDateString();

  if (isToday) {

    return "Today, " + modifiedDate.toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit"
      }
    );

  }

  return modifiedDate.toLocaleDateString();

}