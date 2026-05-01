import { useCallback, useEffect, useState } from "react";
import VirusBackground from "./components/VirusBackground.jsx";
import { usePageEffects } from "./hooks/usePageEffects.js";
import { pages } from "./pages/index.js";

const pageById = new Map(pages.map((page) => [page.id, page]));

function readRoute() {
  const rawHash = window.location.hash.replace(/^#\/?/, "").replace(/\/$/, "");
  const id = rawHash || "home";

  return pageById.get(id) || pageById.get("home");
}

function Header({ currentPage, onNavigate }) {
  return (
    <header className="site-header">
      <nav className="navbar">
        <a className="brand" href="#/" onClick={(event) => onNavigate(event, pageById.get("home"))}>
          Medical Survey
        </a>
        <div className="nav-links">
          {pages.map((page) => (
            <a
              className={page.id === currentPage.id ? "active" : ""}
              href={page.hash}
              key={page.id}
              onClick={(event) => onNavigate(event, page)}
            >
              {page.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>Copyright 2026 Medical Survey Dashboard</p>
        <p className="footer-sub">Built by Ritam</p>
      </div>
    </footer>
  );
}

function MouseGlow() {
  return <div id="mouse-glow" />;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(readRoute);
  const pageClass = currentPage.pageClass;
  const CurrentPage = currentPage.Component;

  usePageEffects(currentPage.id);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(readRoute());
    };

    window.addEventListener("hashchange", handleHashChange);

    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/");
    }

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    document.title = currentPage.title;

    const isLeaving = document.body.classList.contains("page-leaving");
    document.body.className = isLeaving ? `${pageClass} page-leaving` : pageClass;
  }, [currentPage.title, pageClass]);

  const handleNavigate = useCallback((event, page) => {
    if (!page) return;
    event.preventDefault();

    if (page.id === readRoute().id) return;

    document.body.classList.add("page-leaving");

    window.setTimeout(() => {
      window.location.hash = page.hash;

      window.setTimeout(() => {
        document.body.classList.remove("page-leaving");
      }, 40);
    }, 220);
  }, []);

  return (
    <>
      <VirusBackground pageClass={pageClass} />
      <MouseGlow />
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="page-shell" key={currentPage.id}>
        <CurrentPage />
      </main>
      <Footer />
    </>
  );
}
