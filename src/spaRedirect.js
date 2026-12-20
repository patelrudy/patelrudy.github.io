// GitHub Pages serves public/404.html for any path that isn't a real file, and
// that file turns a path such as /about into /?/about. This puts the real URL
// back before the app looks at it (see resolveView in App.jsx).
//
// Adapted from https://github.com/rafgraph/spa-github-pages (MIT License).
const { pathname, search, hash } = window.location;

if (search[1] === '/') {
  const decoded = search
    .slice(1)
    .split('&')
    .map((part) => part.replace(/~and~/g, '&'))
    .join('?');

  try {
    window.history.replaceState(null, '', pathname.slice(0, -1) + decoded + hash);
  } catch {
    // A malformed link (one that would point at another origin) is rejected by
    // the browser. Leave the URL alone and let the app load normally.
  }
}
