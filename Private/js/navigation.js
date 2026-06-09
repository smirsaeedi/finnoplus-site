// ================================
// Navigation Between Sections
// ================================

let navItems =
document.querySelectorAll("[data-section]");

let pageSections =
document.querySelectorAll(".page-section");

navItems.forEach(function(navItem) {

  navItem.addEventListener(
    "click",
    async function(event) {

      event.preventDefault();

      let targetSectionId =
      navItem.getAttribute("data-section");

      pageSections.forEach(function(section) {

        section.classList.remove(
          "active-section"
        );

      });

      let targetSection =
      document.getElementById(
        targetSectionId
      );

      if (!targetSection) {

        console.log(
          "Section not found:",
          targetSectionId
        );

        return;

      }

      targetSection.classList.add(
        "active-section"
      );

      document
      .querySelectorAll(".nav-item")
      .forEach(function(item) {

        item.classList.remove(
          "active"
        );

      });

      if (
        navItem.classList.contains(
          "nav-item"
        )
      ) {

        navItem.classList.add(
          "active"
        );

      }

      // ================================
      // Dashboard
      // ================================

      if (
        targetSectionId ===
        "dashboardSection"
      ) {

        await updateDashboard();

      }

      // ================================
      // Resources
      // ================================

      if (
        targetSectionId ===
        "resourcesSection"
      ) {

        await updateResourcesPage();

      }

      // ================================
      // Works
      // ================================

      if (
        targetSectionId ===
        "worksSection"
      ) {

        if (
          typeof updateWorksPage ===
          "function"
        ) {

          await updateWorksPage();

        }

      }

      // ================================
      // Projects
      // ================================

      if (
        targetSectionId ===
        "projectsSection"
      ) {

        if (
          typeof updateProjectsPage ===
          "function"
        ) {

          await updateProjectsPage();

        }

      }

      // ================================
      // Portfolios
      // ================================

      if (
        targetSectionId ===
        "portfoliosSection"
      ) {

        if (
          typeof updatePortfoliosPage ===
          "function"
        ) {

          await updatePortfoliosPage();

        }

      }

      // ================================
      // Reports
      // ================================

      if (
        targetSectionId ===
        "reportsSection"
      ) {

        if (
          typeof updateReportsPage ===
          "function"
        ) {

          await updateReportsPage();

        }

      }

    }
  );

});