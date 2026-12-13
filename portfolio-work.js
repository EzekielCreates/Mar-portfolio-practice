(function () {
  var artworks = window.PORTFOLIO_ARTWORKS || [];
  var categoryLabels = {
    character: "Character + Prop",
    ui: "Design + UI",
    illustration: "Illustration",
  };
  var categoryPages = {
    character: "character-prop-gallery.html",
    ui: "design-ui-gallery.html",
    illustration: "illustration-gallery.html",
  };

  function createImage(item) {
    var image = document.createElement("img");
    image.className = "art-image";
    image.src = item.src;
    image.alt = item.alt;
    image.width = item.width;
    image.height = item.height;
    image.loading = "lazy";
    image.decoding = "async";
    image.setAttribute("data-gallery-image", "");
    image.setAttribute("data-full-src", item.fullSrc);
    return image;
  }

  function renderCompleteGallery(container) {
    artworks.forEach(function (item) {
      var section = document.createElement("section");
      section.className = "art-view";
      section.setAttribute(
        "aria-label",
        categoryLabels[item.category] + ": " + item.alt,
      );
      section.setAttribute("data-category", item.category);

      var frame = document.createElement("div");
      frame.className = "art-frame";
      var button = document.createElement("button");
      button.className = "art-image-button";
      button.type = "button";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", "Open " + item.alt + " fullscreen");
      button.appendChild(createImage(item));
      frame.appendChild(button);
      section.appendChild(frame);
      container.appendChild(section);
    });
  }

  var completeGallery = document.getElementById("all-work-gallery");
  if (completeGallery) renderCompleteGallery(completeGallery);

  var grid = document.getElementById("portfolio-grid");
  if (!grid) return;

  var tabs = Array.prototype.slice.call(
    document.querySelectorAll('.filter-tab[role="tab"]'),
  );
  var expandButton = document.getElementById("portfolio-expand");
  var allWorksLink = document.getElementById("portfolio-all-works-link");
  var activeFilter = "all";
  var expanded = false;
  var allItems = [];
  var categoryGroups = ["character", "ui", "illustration"].map(
    function (category) {
      return artworks.filter(function (item) {
        return item.category === category;
      });
    },
  );
  for (
    var index = 0;
    index <
    Math.max.apply(
      null,
      categoryGroups.map(function (group) {
        return group.length;
      }),
    );
    index++
  ) {
    categoryGroups.forEach(function (group) {
      if (group[index]) allItems.push(group[index]);
    });
  }

  function createCard(item) {
    var article = document.createElement("article");
    article.className = "portfolio-card";
    article.setAttribute("data-category", item.category);

    var imageLink = document.createElement("a");
    imageLink.className = "portfolio-card__image-link";
    imageLink.href = item.galleryPage;
    imageLink.target = "_blank";
    imageLink.rel = "noopener";
    imageLink.setAttribute(
      "aria-label",
      "View " + item.alt + " in " + item.categoryLabel,
    );

    var image = document.createElement("img");
    image.className = "portfolio-card__image";
    image.src = item.src;
    image.alt = item.alt;
    image.width = item.width;
    image.height = item.height;
    image.loading = "lazy";
    image.decoding = "async";
    imageLink.appendChild(image);

    var details = document.createElement("div");
    details.className = "portfolio-card__details";
    var title = document.createElement("h3");
    title.className = "portfolio-card__title";
    title.textContent = item.alt;
    var category = document.createElement("span");
    category.className = "portfolio-card__category";
    category.textContent = item.categoryLabel;
    details.appendChild(title);
    details.appendChild(category);

    article.appendChild(imageLink);
    article.appendChild(details);
    return article;
  }

  function setTabStyle(tab, active) {
    tab.setAttribute("aria-selected", active ? "true" : "false");
    tab.className = active
      ? "portfolio-tab--active filter-tab"
      : "portfolio-tab filter-tab";
  }

  function renderLandingGrid() {
    var items =
      activeFilter === "all"
        ? allItems
        : artworks.filter(function (item) {
            return item.category === activeFilter;
          });
    var visibleItems = items.slice(0, expanded ? 8 : 4);

    while (grid.firstChild) grid.removeChild(grid.firstChild);
    visibleItems.forEach(function (item) {
      grid.appendChild(createCard(item));
    });

    expandButton.hidden = expanded || items.length <= 4;
    allWorksLink.hidden = !expanded;
    if (expanded) {
      allWorksLink.href =
        activeFilter === "all"
          ? "all-work-gallery.html"
          : categoryPages[activeFilter];
      allWorksLink.textContent =
        activeFilter === "all"
          ? "View all " + artworks.length + " works"
          : "View all " +
            items.length +
            " " +
            categoryLabels[activeFilter] +
            " works";
    }

    var selectedTab = tabs.filter(function (tab) {
      return tab.getAttribute("data-filter") === activeFilter;
    })[0];
    if (selectedTab) grid.setAttribute("aria-labelledby", selectedTab.id);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activeFilter = tab.getAttribute("data-filter");
      expanded = false;
      tabs.forEach(function (item) {
        setTabStyle(item, item === tab);
      });
      renderLandingGrid();
    });
  });

  expandButton.addEventListener("click", function () {
    expanded = true;
    renderLandingGrid();
  });

  renderLandingGrid();
})();
