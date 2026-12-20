import { useEffect } from 'react';
import './NotFoundPage.css';

// Shown for any address that isn't the page itself.
const NotFoundPage = () => {
  useEffect(() => {
    document.title = "Page not found | Rudresh's Portfolio";
  }, []);

  return (
    <section className="not-found">
      <p className="not-found-code rise">404</p>
      <h1 className="rise">Page not found</h1>
      <p className="not-found-text rise">That page doesn&apos;t exist, or it has moved.</p>
      <a href="/" className="not-found-link rise">
        Back to home
      </a>
    </section>
  );
};

export default NotFoundPage;
