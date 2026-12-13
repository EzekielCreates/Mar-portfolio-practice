(function () {
  var menuButton = document.getElementById("mobile-menu-button");
  var mobileMenu = document.getElementById("mobile-menu");
  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", function () {
      var isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", isOpen ? "false" : "true");
      mobileMenu.setAttribute("aria-hidden", isOpen ? "true" : "false");
      mobileMenu.classList.toggle("is-open", !isOpen);
    });
  }

  var photos = Array.prototype.slice.call(
    document.querySelectorAll("[data-gallery-image]"),
  );
  var viewer = document.getElementById("photo-viewer");
  if (!photos.length || !viewer) return;

  var viewerImage = document.getElementById("viewer-image");
  var viewerCount = document.getElementById("viewer-count");
  var viewerCaption = document.createElement("p");
  viewerCaption.id = "viewer-caption";
  viewerCaption.className = "viewer-caption";
  viewerCaption.setAttribute("aria-live", "polite");
  viewer.setAttribute("aria-describedby", "viewer-caption");
  viewer.insertBefore(viewerCaption, viewerCount);
  var previousButton = document.getElementById("viewer-prev");
  var nextButton = document.getElementById("viewer-next");
  var closeButton = document.getElementById("viewer-close");
  var currentIndex = 0;
  var focusedTrigger = null;
  var previousBodyOverflow = "";
  var animationVersion = 0;

  function showPhoto(photo, version) {
    var previewSource = photo.currentSrc || photo.src;
    var fullSource = photo.getAttribute("data-full-src");
    viewerImage.src = previewSource;
    viewerImage.alt = photo.alt;
    viewerCaption.textContent = photo.alt;
    if (!fullSource || fullSource === previewSource) return;

    var fullImage = new Image();
    fullImage.onload = function () {
      if (version !== animationVersion || viewer.hasAttribute("hidden")) return;
      viewerImage.src = fullSource;
    };
    fullImage.onerror = function () {
      console.error("Unable to load full-size gallery image:", fullSource);
    };
    fullImage.src = fullSource;
  }

  function updateCounter() {
    viewerCount.textContent = currentIndex + 1 + " / " + photos.length;
    previousButton.disabled = photos.length < 2;
    nextButton.disabled = photos.length < 2;
  }

  function openViewer(index, trigger) {
    var version = ++animationVersion;
    viewerImage.getAnimations().forEach(function (animation) {
      animation.cancel();
    });
    currentIndex = index;
    focusedTrigger = trigger;
    showPhoto(photos[currentIndex], version);
    updateCounter();
    viewer.removeAttribute("hidden");
    viewer.setAttribute("aria-hidden", "false");
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.focus();
  }

  function closeViewer() {
    if (viewer.hasAttribute("hidden")) return;
    animationVersion++;
    viewerImage.getAnimations().forEach(function (animation) {
      animation.cancel();
    });
    viewer.setAttribute("hidden", "");
    viewer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = previousBodyOverflow;
    if (focusedTrigger) focusedTrigger.focus();
  }

  function movePhoto(direction) {
    if (photos.length < 2) return;

    currentIndex = (currentIndex + direction + photos.length) % photos.length;
    var photo = photos[currentIndex];
    var version = ++animationVersion;
    viewerCount.textContent = currentIndex + 1 + " / " + photos.length;
    viewerImage.getAnimations().forEach(function (animation) {
      animation.cancel();
    });

    function showNextPhoto() {
      if (version !== animationVersion) return;
      showPhoto(photo, version);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      viewerImage.animate(
        [
          { transform: "translateX(" + direction * 28 + "px)", opacity: 0 },
          { transform: "translateX(0)", opacity: 1 },
        ],
        { duration: 180, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showNextPhoto();
      return;
    }

    var exitAnimation = viewerImage.animate(
      [
        { transform: "translateX(0)", opacity: 1 },
        { transform: "translateX(" + direction * -28 + "px)", opacity: 0 },
      ],
      { duration: 120, easing: "ease-in" },
    );
    exitAnimation.onfinish = showNextPhoto;
  }

  photos.forEach(function (photo, index) {
    var frame = photo.closest(".art-frame");
    if (frame && !frame.querySelector(".art-caption")) {
      var caption = document.createElement("p");
      caption.className = "art-caption";
      caption.textContent = photo.alt;
      frame.appendChild(caption);
    }

    var button = photo.closest(".art-image-button");
    if (button) {
      button.addEventListener("click", function () {
        openViewer(index, button);
      });
    }
  });

  closeButton.addEventListener("click", closeViewer);
  previousButton.addEventListener("click", function () {
    movePhoto(-1);
  });
  nextButton.addEventListener("click", function () {
    movePhoto(1);
  });
  viewer.addEventListener("click", function (event) {
    if (event.target === viewer) closeViewer();
  });
  document.addEventListener("keydown", function (event) {
    if (viewer.hasAttribute("hidden")) return;
    if (event.key === "Escape") {
      closeViewer();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      movePhoto(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      movePhoto(1);
    } else if (event.key === "Tab") {
      var focusable = Array.prototype.slice.call(
        viewer.querySelectorAll("button:not(:disabled)"),
      );
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
