// ================================
// Application Startup
// ================================

window.addEventListener(
  "DOMContentLoaded",
  async function() {

    loadSettings();

    try {

      workspaceFolder =
      await loadWorkspaceFolder();

      if (workspaceFolder) {

        let hasPermission =
        await verifyPermission(workspaceFolder);

        if (hasPermission) {

          currentWorkspace.textContent =
          workspaceFolder.name;

          await createWorkspaceSubfolders();
          console.log("Workspace folder restored.");
          await updateDashboard();
          await updateResourcesPage();

        } else {

          currentWorkspace.textContent =
          "Permission needed. Please select folder again.";

        }

      }

    } catch(error) {

      console.error("APP ERROR:", error);

      console.log(
        "No saved workspace folder found."
      );

    }

  }
);