import { useLayoutEffect } from 'react';
import NavBar from './components/NavBar';
import PlexusBackground from './components/PlexusBackground';
import HomePage from './components/HomePage';
import AboutPage from './components/AboutPage';
// import ResumePage from './components/ResumePage';
import NotFoundPage from './components/NotFoundPage';

// The site is one page. Home and About are sections of it, reached by
// scrolling or through the nav bar's #home and #about links.

// Addresses from when each section was a page of its own. They still work, and
// land on the matching section.
const LEGACY_PATHS = { '/about': 'about' };

// Decides what an address shows. Runs once: nothing changes the path after
// that without loading the page again.
const resolveView = () => {
  const { pathname, search } = window.location;
  const path = pathname.replace(/\/+$/, '') || '/';

  const section = LEGACY_PATHS[path];
  if (section) {
    window.history.replaceState(null, '', `/${search}#${section}`);
    return 'page';
  }

  return path === '/' || path === '/index.html' ? 'page' : 'not-found';
};

const view = resolveView();

function App() {
  // The sections are drawn by JavaScript, after the browser has already looked
  // for the #section named in the address and found nothing. Go there now.
  useLayoutEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <>
      <PlexusBackground />
      {/* Away from the page itself, the section links have to lead back to it. */}
      <NavBar linkPrefix={view === 'page' ? '' : '/'} />
      <main>
        {view === 'page' ? (
          <>
            <HomePage />
            <AboutPage />
            {/* <ResumePage /> */}
          </>
        ) : (
          <NotFoundPage />
        )}
      </main>
    </>
  );
}

export default App;
