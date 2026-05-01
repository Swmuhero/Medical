import { useEffect } from "react";

function revealElement(element) {
  if (!element) return;

  element.classList.add("reveal-item");

  requestAnimationFrame(() => {
    element.classList.add("is-visible");
  });
}

export function usePageEffects(routeKey) {
  useEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header) return undefined;

    const syncHeader = () => {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };

    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });

    return () => window.removeEventListener("scroll", syncHeader);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll(
      ".summary-grid, .container, .content-card, .table-container, .chart-container, .chart-controls"
    );

    elements.forEach((element) => {
      element.classList.add("reveal-item");
      element.classList.remove("is-visible");
    });

    if (!("IntersectionObserver" in window)) {
      elements.forEach(revealElement);
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        revealElement(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14 });

    elements.forEach((element) => {
      if (!element.classList.contains("hidden")) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [routeKey]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const panels = document.querySelectorAll(
      ".summary-card, .container, .content-card, .table-container, .chart-container"
    );
    const cleanups = [];

    panels.forEach((panel) => {
      const handleMouseMove = (event) => {
        const rect = panel.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

        panel.style.setProperty("--tilt-x", `${(-y * 2.4).toFixed(2)}deg`);
        panel.style.setProperty("--tilt-y", `${(x * 2.4).toFixed(2)}deg`);
      };
      const handleMouseLeave = () => {
        panel.style.setProperty("--tilt-x", "0deg");
        panel.style.setProperty("--tilt-y", "0deg");
      };

      panel.addEventListener("mousemove", handleMouseMove);
      panel.addEventListener("mouseleave", handleMouseLeave);
      cleanups.push(() => {
        panel.removeEventListener("mousemove", handleMouseMove);
        panel.removeEventListener("mouseleave", handleMouseLeave);
      });
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [routeKey]);

  useEffect(() => {
    const glow = document.getElementById("mouse-glow");
    if (!glow) return undefined;

    const handleMouseMove = (event) => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    };

    document.addEventListener("mousemove", handleMouseMove);

    const targets = document.querySelectorAll(
      ".container, .table-container, .chart-container, .content-card, button, input, .nav-links a"
    );
    const cleanups = [];

    targets.forEach((element) => {
      const hideGlow = () => {
        glow.style.opacity = "0";
      };
      const showGlow = () => {
        glow.style.opacity = "1";
      };

      element.addEventListener("mouseenter", hideGlow);
      element.addEventListener("mouseleave", showGlow);
      cleanups.push(() => {
        element.removeEventListener("mouseenter", hideGlow);
        element.removeEventListener("mouseleave", showGlow);
      });
    });

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [routeKey]);
}
