import { useEffect, useState } from 'react';
import { FaGithub, FaEnvelope } from 'react-icons/fa';
import './NavBar.css';

// The sections of the page, in order. Each id matches a <section id="...">.
const sections = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  // { id: 'resume', label: 'Resume' },
];

// Tracks which section is on screen: the one crossing the middle of the window.
const useActiveSection = () => {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const elements = sections.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // Narrows the watched area to a line across the middle of the window.
      { rootMargin: '-50% 0px -50% 0px' },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return active;
};

// linkPrefix is '' on the page itself and '/' anywhere else (the not-found
// screen), where the section links have to lead back to the page first.
const NavBar = ({ linkPrefix = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeSection = useActiveSection();

  const toggleMenu = () => setIsOpen((open) => !open);
  const closeMenu = () => setIsOpen(false);

  // While the mobile menu is open: stop the page behind it scrolling, and let
  // Escape close it.
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.documentElement.classList.add('no-scroll');
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.documentElement.classList.remove('no-scroll');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <header className={`navbar ${isOpen ? 'open' : ''}`}>
      <nav className="navbar-inner" aria-label="Main">
        <button
          type="button"
          className="navbar-toggle"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="navbar-menu"
          onClick={toggleMenu}
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
        <ul id="navbar-menu" className={`navbar-menu ${isOpen ? 'open' : ''}`}>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`${linkPrefix}#${id}`}
                className={`navbar-link ${activeSection === id ? 'active' : ''}`}
                aria-current={activeSection === id ? 'location' : undefined}
                onClick={closeMenu}
              >
                {label}
              </a>
            </li>
          ))}
          <li className="navbar-icons">
            <a
              href="https://github.com/patelrudy"
              target="_blank"
              rel="noopener noreferrer"
              className="navbar-icon"
              aria-label="GitHub"
            >
              <FaGithub size={20} aria-hidden="true" />
            </a>
            <a href="mailto:rpatelweb@gmail.com" className="navbar-icon" aria-label="Email">
              <FaEnvelope size={20} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default NavBar;
