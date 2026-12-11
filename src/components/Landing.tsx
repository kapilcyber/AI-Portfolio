import { PropsWithChildren, useEffect, useState } from "react";
import "./styles/Landing.css";
import { config } from "../config";

const MOBILE_MAX = 1024;

const Landing = ({ children }: PropsWithChildren) => {
  const nameParts = config.developer.fullName.split(" ");
  const firstName = nameParts[0] || config.developer.name;
  const lastName = nameParts.slice(1).join(" ") || "";

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= MOBILE_MAX : true
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= MOBILE_MAX);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Mobile / tablet: text intro ONLY — no photo, no desktop hero markup
  if (isMobile) {
    return (
      <div className="landing-section landing-section-mobile" id="landingDiv">
        <div className="landing-mobile-intro">
          <div className="mobile-intro-badge">AI • WEB • IMMERSIVE</div>
          <p className="mobile-intro-hello">Hello, I'm</p>
          <h1 className="mobile-intro-name">
            {firstName}
            {lastName ? <span> {lastName}</span> : null}
          </h1>
          <p className="mobile-intro-title">{config.developer.title}</p>
          <p className="mobile-intro-desc">
            Building intelligent systems, modern web apps, and AI agents from{" "}
            {config.social.location}.
          </p>
          <div className="mobile-intro-tags">
            <span>AI Engineer</span>
            <span>Full-Stack</span>
            <span>Python</span>
          </div>
          <div className="mobile-intro-actions">
            <a
              href="#work"
              className="mobile-intro-btn mobile-intro-btn-primary"
              data-cursor="disable"
            >
              View Work
            </a>
            <a
              href="#contact"
              className="mobile-intro-btn mobile-intro-btn-ghost"
              data-cursor="disable"
            >
              Contact
            </a>
          </div>
          <a href="#about" className="mobile-intro-scroll" data-cursor="disable">
            Scroll to explore
          </a>
        </div>
      </div>
    );
  }

  // Desktop: original split layout + 3D character slot
  return (
    <div className="landing-section" id="landingDiv">
      <div className="stars-layer" aria-hidden="true">
        <div className="stars stars-small"></div>
        <div className="stars stars-medium"></div>
        <div className="stars stars-large"></div>
      </div>

      <div className="landing-container landing-desktop">
        <div className="landing-intro">
          <div className="landing-hero-badge">AI • WEB • IMMERSIVE EXPERIENCES</div>
          <h2>Hello! I'm</h2>
          <h1>
            {firstName.toUpperCase()}{" "}
            <br />
            {lastName && <span>{lastName.toUpperCase()}</span>}
          </h1>
        </div>
        <div className="landing-info">
          <h3>An</h3>
          <h2 className="landing-info-h2">
            <div className="landing-h2-1">AI Engineer</div>
          </h2>
          <h2>
            <div className="landing-h2-info">Full-Stack Developer</div>
          </h2>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Landing;
