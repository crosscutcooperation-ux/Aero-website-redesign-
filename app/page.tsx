import Image from "next/image";
import { EnquiryForm, Header } from "./interactive";
import { SolutionExplorer } from "./stories";
import { DevelopmentSequence } from "./service-film";
import { WhyAeroTrail } from "./why-evolution";
import { ScrambleText, WordingMotion } from "./wording-motion";
import { PortalHero, ProjectGallery } from "./motion";
import { number, process, site } from "./content";

function Chapter({ index }: { index: number }) {
  const { label } = site.chapters[index];
  return <p className="chapter mono"><span>{label}</span><span className="chapter-number">{number(index)} / {number(site.chapters.length - 1)}</span></p>;
}

function Heading({ chapter }: { chapter: 1 | 2 | 3 | 4 | 5 | 6 | 7 }) {
  const { id, title } = site.chapters[chapter];
  return <h2 id={id + "-title"} data-slide-wording>{title[0]}{title.length > 1 && <><br />{title[1]}</>}</h2>;
}

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <WordingMotion />
      <main id="main" tabIndex={-1}>
        <PortalHero>
          <div className="shell portal-opening" data-hero-panel="0">
            <h1 id="hero-title">
              {site.heroTitle.map((line, index) => (
                <span className="hero-line" key={line}><span className={index === 2 ? "accent" : undefined}>{line}</span></span>
              ))}
            </h1>
            <div className="button-row hero-actions">
              <a href="#contact" className="button button-accent">{site.cta}</a>
              <a href="#services" className="button button-outline">Explore Services</a>
            </div>
            <p className="hero-description small-editorial"><ScrambleText text={site.heroIntro} /></p>
          </div>
        </PortalHero>

        <section id="intro" className="intro shell" aria-labelledby="intro-title">
          <h2 id="intro-title" data-slide-wording>Technology should<br />solve problems.</h2>
          <p className="small-editorial"><ScrambleText text={site.intro} /></p>
        </section>

        <section id="services" className="section services" aria-labelledby="services-title">
          <div className="shell">
            <div className="section-heading">
              <Heading chapter={1} />
              <p><ScrambleText text={site.chapters[1].description} /></p>
            </div>
          </div>
          <DevelopmentSequence />
        </section>

        <section id="solutions" className="section solutions" aria-labelledby="solutions-title">
          <div className="shell">
            <div className="section-heading">
              <Heading chapter={2} />
              <p><ScrambleText text={site.chapters[2].description} /></p>
            </div>
            <SolutionExplorer />
          </div>
        </section>

        <ProjectGallery />

        <section id="process" className="section process" aria-labelledby="process-title">
          <div className="shell">
            <div className="section-heading"><Heading chapter={4} /></div>
          </div>
          <div className="process-film" aria-label="Discover, design, build, and deploy">
            <div className="film-stage">
              {site.film.map(({ image, label, title }, index) => (
                <figure className={"film-panel film-" + (index + 1)} key={title}>
                  <Image src={image} alt="" fill sizes="100vw" />
                  <figcaption className="shell">
                    <p className="mono">{label}</p>
                    <p className="film-title"><span>{title}</span></p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="shell">
            <div className="process-visual">
              <div className="blueprint" aria-hidden="true">
                <Image src="/media/aero-blueprint-blue.webp" alt="" width={1000} height={728} />
                <div className="blueprint-grid" />
              </div>
              <ol className="process-list">
                {site.stages.map((stage, index) => (
                  <li key={stage}>
                    <span className="process-node mono">{number(index)}</span>
                    <div><h3>{stage}</h3><p>{process[index]}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="why-aero" className="section why" aria-labelledby="why-aero-title">
          <div className="shell">
            <div className="section-heading"><Heading chapter={5} /></div>
            <WhyAeroTrail />
          </div>
        </section>

        <section id="about" className="section about" aria-labelledby="about-title">
          <div className="shell">
            <Chapter index={6} />
            <div className="about-grid">
              <div className="about-art" aria-hidden="true">
                <Image src="/media/aero-architecture-royal.webp" alt="" width={1200} height={800} />
              </div>
              <div className="about-copy">
                <Heading chapter={6} />
                <p><ScrambleText text={site.about} /></p>
                <a href="#contact" className="text-link">Work with Aero</a>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div className="shell">
            <Chapter index={7} />
            <div className="contact-grid">
              <div className="contact-copy">
                <Heading chapter={7} />
                <p><ScrambleText text={site.contactIntro} /></p>
                <a href={site.contactUrl} className="text-link" target="_blank" rel="noreferrer">Contact Aero</a>
                <p className="location mono">Based in {site.location}</p>
              </div>
              <EnquiryForm />
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="shell">
          <div className="footer-top">
            <p className="mono">Aero Technology <span>/</span> {site.location}</p>
            <nav aria-label="Footer navigation">
              <a href="#work">Selected Work</a>
              <a href="#services">Services</a>
              {site.socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label}</a>)}
            </nav>
            <a className="back-to-top mono" href="#home">Back to top </a>
          </div>
          <a href="#home" className="footer-wordmark" aria-label="Aero Technology, back to top">AERO</a>
          <div className="footer-bottom mono"><span>{site.copyright}</span></div>
        </div>
      </footer>
    </>
  );
}
