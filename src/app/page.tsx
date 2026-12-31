import { Directions } from "@/components/directions";

const EMAIL = "admin@sandbox.lk";
const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap">
          <a href="/" aria-label="Calybridge home">
            <img src="/brand/calybridge-logo-on-blue.svg" alt="Calybridge" width="182" height="52" />
          </a>
          <nav aria-label="Main">
            <a href="#how">How it works</a>
            <a href="#example">Example</a>
            <a href="#companies">For companies</a>
            <a href="#privacy">Privacy</a>
          </nav>
          <a className="button light" href={mail("Calybridge")}>Talk to us</a>
        </div>
      </header>

      <main id="main">
        <section className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <h1>Your next job starts with what you already know.</h1>
              <p>
                When work ends or stops moving, it is hard to see what comes next. Calybridge reads your
                experience, shows you the directions it supports, and keeps a person beside you as you go.
              </p>
              <div className="actions">
                <a className="button light" href={mail("I would like to hear about Calybridge")}>Talk to us</a>
                <a className="text-link" href="#how">See how it works</a>
              </div>
            </div>
            {/* The mark at full scale, with its piers running off the bottom of the section */}
            <svg className="hero-bridge" viewBox="14 20 224 250" aria-hidden="true">
              <path d="M26 300V185.5A24 24 0 0 1 74 185.5V300" stroke="#94B6CC" strokeWidth="19" />
              <path d="M74 300V159A32 32 0 0 1 138 159V300" stroke="#C8DFDB" strokeWidth="22" />
              <path d="M138 300V129A42 42 0 0 1 222 129V300" stroke="#F2EFE7" strokeWidth="26" />
              <circle cx="180" cy="43" r="20" fill="#F2EFE7" />
            </svg>
          </div>
        </section>

        <p className="status">
          <span className="wrap">Calybridge is in development at Sandbox. This page describes what we are building.</span>
        </p>

        <section className="how" id="how">
          <div className="wrap">
            <h2>Three steps across</h2>
            <ol className="arches">
              <li>
                <h3>Tell us what you have done</h3>
                <p>Share your CV and answer some questions about how you like to work.</p>
              </li>
              <li>
                <h3>See where it can take you</h3>
                <p>You get three to five career directions. Each one points to the part of your own history that supports it.</p>
              </li>
              <li>
                <h3>Take the first steps with someone</h3>
                <p>A consultant goes through it with you. You leave with a plan for your next 30 days, starting with one small thing to do this week.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className="example" id="example">
          <div className="wrap">
            <div className="section-head">
              <h2>A direction, and the reason for it</h2>
              <p>
                Here is how it could look for a customer service team leader with eleven years in one company.
                This person is invented for the example.
              </p>
            </div>
            <Directions />
          </div>
        </section>

        <section className="companies" id="companies">
          <div className="wrap split">
            <h2>For companies letting people go</h2>
            <div>
              <p>
                Closing a team is hard on everyone in it. Calybridge gives each person leaving something useful to
                walk away with: a clear picture of what they can do next, and time with a consultant to act on it.
              </p>
              <p>
                You see how many people have taken part. You do not see what anyone said, or what their report says.
                People are more honest when they know that.
              </p>
              <a className="button" href={mail("Calybridge for our company")}>Ask about your team</a>
            </div>
          </div>
        </section>

        <section className="privacy" id="privacy">
          <div className="wrap split">
            <h2>What we hold ourselves to</h2>
            <dl>
              <div>
                <dt>No score, no ranking</dt>
                <dd>You will never be reduced to a percentage or compared with a colleague.</dd>
              </div>
              <div>
                <dt>You check it first</dt>
                <dd>You read the draft and correct it before it becomes your report.</dd>
              </div>
              <div>
                <dt>A person signs it off</dt>
                <dd>Software helps read your CV. A consultant reviews every report before you receive it.</dd>
              </div>
              <div>
                <dt>Personality does not pick your career</dt>
                <dd>Your answers help you understand how you work. They never rule a job in or out.</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="contact">
          <div className="wrap">
            <h2>Not sure what comes next? Start with a conversation.</h2>
            <a className="button light" href={mail("Calybridge")}>Email {EMAIL}</a>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <img src="/brand/calybridge-logo.svg" alt="Calybridge" width="154" height="44" />
          <p>
            A Sandbox product. <a href="https://sandbox.lk">sandbox.lk</a>
          </p>
        </div>
      </footer>
    </>
  );
}
