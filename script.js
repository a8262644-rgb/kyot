const timeline = document.querySelector(".timeline");
    const mainPath = document.querySelector("#main-path");
    const drawPaths = document.querySelectorAll(".draw-path-clone");
    const arrowTip = document.querySelector("#arrow-tip");
    const cards = document.querySelectorAll(".photo-card");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    function setPathLengths() {
      drawPaths.forEach((path) => {
        const length = path.getTotalLength();
        path.style.strokeDasharray = length;
        path.style.strokeDashoffset = length;
        path.dataset.length = length;
      });
    }

    function updateArrow() {
      const rect = timeline.getBoundingClientRect();
      const scrollDistance = rect.height - window.innerHeight;
      const startOffset = window.innerHeight * 0.1;
      const finishOffset = window.innerHeight * 0.18;
      const progress = reduceMotion
        ? 1
        : clamp((-rect.top + startOffset) / (scrollDistance + finishOffset), 0, 1);

      drawPaths.forEach((path) => {
        const length = Number(path.dataset.length);
        path.style.strokeDashoffset = length * (1 - progress);
      });

      const pathLength = mainPath.getTotalLength();
      const pointDistance = clamp(pathLength * progress, 0.01, pathLength - 0.01);
      const currentPoint = mainPath.getPointAtLength(pointDistance);
      const nextPoint = mainPath.getPointAtLength(clamp(pointDistance + 2, 0, pathLength));
      const angle = Math.atan2(nextPoint.y - currentPoint.y, nextPoint.x - currentPoint.x) * 180 / Math.PI;

      arrowTip.setAttribute("transform", `translate(${currentPoint.x} ${currentPoint.y}) rotate(${angle})`);
      arrowTip.style.opacity = progress > 0.015 ? "1" : "0";
    }

    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, {
      threshold: 0.28,
      rootMargin: "0px 0px -8% 0px"
    });

    cards.forEach((card) => cardObserver.observe(card));

    setPathLengths();
    updateArrow();

    window.addEventListener("scroll", updateArrow, { passive: true });
    window.addEventListener("resize", () => {
      setPathLengths();
      updateArrow();
    });

