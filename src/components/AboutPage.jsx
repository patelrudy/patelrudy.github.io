import { useEffect, useState } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import './AboutPage.css';
import portraitSmall from '../assets/personal_image-360.webp';
import portraitLarge from '../assets/personal_image-720.webp';

const words = ['Analytical', 'Creative', 'Adaptable'];

const typingDelay = 100; // delay between typing each letter
const erasingDelay = 50; // delay between erasing each letter
const pauseDelay = 2000; // pause before deleting word and moving to the next one
const nextWordDelay = 350; // pause on the empty line before the next word starts

const TypewriterEffect = () => {
  const reducedMotion = usePrefersReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);

  const word = words[wordIndex];
  const paused = !reverse && subIndex === word.length;

  // Each render schedules exactly one next step, and cancels it on cleanup, so
  // the animation can never double up.
  useEffect(() => {
    if (reducedMotion) return undefined;

    let delay;
    let step;

    if (!reverse && subIndex < word.length) {
      delay = typingDelay;
      step = () => setSubIndex((index) => index + 1);
    } else if (!reverse) {
      delay = pauseDelay;
      step = () => setReverse(true);
    } else if (subIndex > 0) {
      delay = erasingDelay;
      step = () => setSubIndex((index) => index - 1);
    } else {
      delay = nextWordDelay;
      step = () => {
        setReverse(false);
        setWordIndex((index) => (index + 1) % words.length);
      };
    }

    const timeout = setTimeout(step, delay);
    return () => clearTimeout(timeout);
  }, [reducedMotion, reverse, subIndex, word]);

  // With "reduce motion" on, show all three words at once instead of animating.
  if (reducedMotion) {
    return <p className="about-typewriter">{words.join(' · ')}</p>;
  }

  return (
    <p className="about-typewriter">
      <span className="visually-hidden">{words.join(', ')}</span>
      <span aria-hidden="true">{word.substring(0, subIndex)}</span>
      <span className={`about-caret ${paused ? 'blink' : ''}`} aria-hidden="true"></span>
    </p>
  );
};

// The second screen of the page: a heading, then the photo and a short bio.
const AboutPage = () => {
  return (
    <section id="about" className="about" aria-labelledby="about-heading">
      <div className="about-container">
        <div className="about-content">
          <h2 id="about-heading">About Me</h2>
        </div>
        <div className="about-content-effect">
          <TypewriterEffect />
        </div>
      </div>
      <div className="personal-section">
        <div className="personal-image">
          <img
            src={portraitLarge}
            srcSet={`${portraitSmall} 360w, ${portraitLarge} 720w`}
            sizes="(max-width: 768px) 220px, 300px"
            width="720"
            height="720"
            alt="Rudresh Patel"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="personal-info">
          <p className="personal-greeting">Hey there!</p>
          <p>
            I am a software engineer who applies problem-solving skills to formalize general problem
            statements into precise algorithmic solutions.
          </p>
          <p>
            When I&apos;m not working, you&apos;ll probably find me working on a DIY project, or
            hitting the road for a spontaneous trip.
          </p>
          <p>I&apos;m always open for engaging conversations and potential collaborations.</p>
        </div>
      </div>
    </section>
  );
};

export default AboutPage;
