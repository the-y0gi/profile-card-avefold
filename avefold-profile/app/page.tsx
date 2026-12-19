import { ArrowDown, ArrowUp } from "lucide-react";
import AltitudeEcosystem from "@/components/AltitudeEcosystem";
import { BooleanProvider } from "@/components/BooleanContext";
import BooleanHero from "@/components/BooleanHero";
import BooleanHud from "@/components/BooleanHud";
import BooleanScrambleText from "@/components/BooleanScrambleText";
import ProfileCard from "@/components/ProfileCard";
import SocialLinks from "@/components/SocialLinks";
import ThemeToggle from "@/components/ThemeToggle";
import ToolkitList from "@/components/ToolkitList";

export default function Home() {
  return (
    <BooleanProvider>
      <main className="profile-shell">
        <header className="topbar">
          <div className="topbar__inner">
            <a className="wordmark" href="#home" aria-label="Yogesh Gadhewal — home">
              <span className="wordmark__mark">YG</span>
              <span className="wordmark__divider" />
              <span>
                INDEPENDENT
                <br />
                DEVELOPER
              </span>
            </a>

            <nav className="topnav" aria-label="Main navigation">
              <a href="#profile">
                PROFILE <ArrowDown size={12} strokeWidth={1.6} />
              </a>
              <a href="#altitude">
                SYSTEM <ArrowDown size={12} strokeWidth={1.6} />
              </a>
              <a href="#stack">
                STACK <ArrowDown size={12} strokeWidth={1.6} />
              </a>
            </nav>

            <div className="topbar__controls">
              <BooleanHud />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <BooleanHero />

        <section className="signal-section" id="signal" aria-labelledby="signal-title">
          <div className="section-kicker">
            <span className="kicker-with-badge">
              <span className="boolean-badge">01</span>
              <span>PROFILE &amp; SIGNAL</span>
            </span>
            <span>ABOUT YOGESH GADHEWAL</span>
          </div>

          <div className="signal-grid">
            <div className="signal-copy">
              <h2 id="signal-title">
                <BooleanScrambleText
                  text="Interfaces with a point of view."
                  highlight="point of view."
                />
              </h2>
              <p>
                I’m Yogesh, a full stack developer drawn to the space where considered design meets
                dependable engineering. I turn ideas into clear, expressive digital experiences—built
                to feel as good as they work.
              </p>
              <a className="text-link" href="#stack">
                EXPLORE THE TOOLKIT <ArrowDown size={14} strokeWidth={1.6} />
              </a>
            </div>

            <ProfileCard />
          </div>
        </section>

        <div id="altitude">
          <AltitudeEcosystem />
        </div>

        <section className="stack-section" id="stack" aria-labelledby="stack-title">
          <div className="section-kicker">
            <span className="kicker-with-badge">
              <span className="boolean-badge">03</span>
              <span>THE TOOLKIT</span>
            </span>
            <span>THREE BUILDING BLOCKS</span>
          </div>

          <div className="stack-layout">
            <h2 id="stack-title">
              <BooleanScrambleText text="Made with intent." highlight="intent." />
            </h2>
            <ToolkitList />
          </div>
        </section>

        <footer className="footer">
          <a className="footer-name" href="#home">
            YOGESH GADHEWAL<span>®</span>
          </a>
          <SocialLinks ids={["github", "linkedin", "email"]} variant="inline" />
          <a href="#home">
            BACK TO TOP <ArrowUp size={13} strokeWidth={1.6} />
          </a>
        </footer>
      </main>
    </BooleanProvider>
  );
}
