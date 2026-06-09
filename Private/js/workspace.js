// ================================
// Workspace Folder + IndexedDB
// ================================

let workspaceFolder = null;

let selectFolderBtn =
document.getElementById("selectFolderBtn");

let currentWorkspace =
document.getElementById("currentWorkspace");


// ================================
// Open IndexedDB
// ================================

function openWorkspaceDB() {

  return new Promise(function(resolve, reject) {

    let request =
    indexedDB.open("FinnoPlusDB", 1);

    request.onupgradeneeded = function(event) {

      let db =
      event.target.result;

      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings");
      }

    };

    request.onsuccess = function(event) {
      resolve(event.target.result);
    };

    request.onerror = function() {
      reject("Could not open IndexedDB");
    };

  });

}


// ================================
// Save Workspace Folder
// ================================

async function saveWorkspaceFolder(folderHandle) {

  let db =
  await openWorkspaceDB();

  return new Promise(function(resolve, reject) {

    let tx =
    db.transaction("settings", "readwrite");

    let store =
    tx.objectStore("settings");

    store.put(folderHandle, "workspaceFolder");

    tx.oncomplete = function() {
      resolve();
    };

    tx.onerror = function() {
      reject("Could not save workspace folder");
    };

  });

}


// ================================
// Load Workspace Folder
// ================================

async function loadWorkspaceFolder() {

  let db =
  await openWorkspaceDB();

  return new Promise(function(resolve, reject) {

    let tx =
    db.transaction("settings", "readonly");

    let store =
    tx.objectStore("settings");

    let request =
    store.get("workspaceFolder");

    request.onsuccess = function() {
      resolve(request.result || null);
    };

    request.onerror = function() {
      reject("Could not load workspace folder");
    };

  });

}


// ================================
// Verify Permission
// ================================

async function verifyPermission(folderHandle) {

  let options = {
    mode: "readwrite"
  };

  if (
    await folderHandle.queryPermission(options) === "granted"
  ) {
    return true;
  }

  if (
    await folderHandle.requestPermission(options) === "granted"
  ) {
    return true;
  }

  return false;

}


// ================================
// Create Workspace Subfolders
// ================================

async function createWorkspaceSubfolders() {

  if (!workspaceFolder) {
    return;
  }

  await workspaceFolder.getDirectoryHandle(
    "Resources",
    { create: true }
  );

  await workspaceFolder.getDirectoryHandle(
    "Works",
    { create: true }
  );

  await workspaceFolder.getDirectoryHandle(
    "Projects",
    { create: true }
  );

  await workspaceFolder.getDirectoryHandle(
    "Portfolios",
    { create: true }
  );

  await workspaceFolder.getDirectoryHandle(
    "Reports",
    { create: true }
  );

}


// ================================
// Select Workspace Folder
// ================================

if (selectFolderBtn) {

  selectFolderBtn.addEventListener(
    "click",
    async function() {

      try {

        workspaceFolder =
        await window.showDirectoryPicker();

        await saveWorkspaceFolder(workspaceFolder);

        currentWorkspace.textContent =
        workspaceFolder.name;

        await createWorkspaceSubfolders();

        console.log(
          "Workspace folders verified."
        );

        await updateDashboard();

        if (typeof updateResourcesPage === "function") {
          await updateResourcesPage();
        }

      } catch(error) {

        console.log(
          "Folder selection cancelled or failed."
        );

      }

    }
  );

}