import { FaGithub, FaEnvelope, FaChevronDown } from 'react-icons/fa';
import './HomePage.css';

// The opening screen of the page.
const HomePage = () => {
  return (
    <section id="home" className="home" aria-label="Home">
      <div className="home-content">
        <h1 className="home-name rise">Rudresh Patel</h1>
        <p className="home-school rise">Georgia Institute of Technology</p>
        <p className="home-degree rise">Computer Science</p>
        <p className="home-threads rise">
          with <span>Intelligence</span> and <span>Devices</span> threads
        </p>
      </div>
      <nav className="home-icons rise" aria-label="GitHub and email">
        <a href="https://github.com/patelrudy" target="_blank" rel="noopener noreferrer">
          <FaGithub aria-hidden="true" />
          <span>GitHub</span>
        </a>
        <a href="mailto:rpatelweb@gmail.com">
          <FaEnvelope aria-hidden="true" />
          <span>Email</span>
        </a>
      </nav>
      <a href="#about" className="home-scroll rise" aria-label="Scroll down to About">
        <FaChevronDown aria-hidden="true" />
      </a>
    </section>
  );
};

export default HomePage;
