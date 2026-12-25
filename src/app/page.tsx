"use client";

import { useState } from "react";

const installCommand = "npm i Crayonic";

function CodeMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <path d="M25 19 11 35l14 17M47 19l14 16-14 17M42 13 30 58" />
    </svg>
  );
}

function VerifiedMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <path d="M36 8c5 0 7 4 11 5 4 1 9-1 12 3s1 8 3 12 6 5 6 10-4 7-5 11 1 9-3 12-8 1-12 3-6 6-11 6-7-4-11-5-9 1-12-3-1-8-3-12-6-6-6-11 4-7 5-11-1-9 3-12 8-1 12-3 6-6 11-6Z" />
      <path d="m23 37 9 9 18-20" />
    </svg>
  );
}

function SparkMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <path d="M36 7c2 18 7 23 26 29-19 4-24 10-26 29-3-19-8-25-27-29C28 30 33 25 36 7Z" />
      <path d="M57 8c1 7 3 9 10 10-7 2-9 4-10 11-1-7-3-9-10-11 7-1 9-3 10-10Z" />
    </svg>
  );
}

export default function Home() {
  const [copied, setCopied] = useState(false);

  async function copyInstallCommand() {
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main>
      <nav className="topbar" aria-label="Main navigation">
        <a className="wordmark" href="#top" aria-label="Crayonic home">
          <span className="brand-stamp">c</span>
          crayonic<span className="wordmark-period">.</span>
        </a>
        <a className="nav-link" href="#collection">
          Meet the icons <span aria-hidden="true">↘</span>
        </a>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> SVG ICON LIBRARY</p>
          <h1>
            A little less <span className="scribble-word">perfect.</span>
            <br />
            A lot more <span className="character-word">you.</span>
          </h1>
          <p className="intro">
            Meet Crayonic: hand-drawn, crayon-style SVG icons made to bring a bit
            of warmth and personality to your interface.
          </p>
          <button className="install-button" type="button" onClick={copyInstallCommand}>
            <span className="terminal-prompt" aria-hidden="true">$</span>
            <code>{installCommand}</code>
            <span className="copy-label">{copied ? "Copied!" : "Copy"}</span>
          </button>
          <p className="install-note">One tiny command. A whole lot of character.</p>
        </div>

        <div className="hero-art" aria-label="A preview of playful hand-drawn icons">
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <div className="scribble-card scribble-card-code"><CodeMark /><span>made to make</span></div>
          <div className="scribble-card scribble-card-check"><VerifiedMark /><span>feel a little more human</span></div>
          <div className="scribble-card scribble-card-spark"><SparkMark /></div>
          <span className="art-note">drawn with good vibes</span>
          <span className="art-arrow" aria-hidden="true">↙</span>
        </div>
      </section>

      <section className="collection" id="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE LITTLE DETAILS</p>
            <h2>Icons with a point of view.</h2>
          </div>
          <p className="section-description">
            Familiar favorites, sketched by hand. Built as SVG so they stay
            crisp wherever your ideas take them.
          </p>
        </div>
        <div className="icon-row">
          <article className="icon-card card-yellow">
            <div className="icon-art"><CodeMark /></div>
            <div className="icon-caption"><span>LeetCode</span><span className="icon-index">01</span></div>
          </article>
          <article className="icon-card card-pink">
            <div className="icon-art"><VerifiedMark /></div>
            <div className="icon-caption"><span>Verified</span><span className="icon-index">02</span></div>
          </article>
          <article className="icon-card card-blue">
            <div className="icon-art"><SparkMark /></div>
            <div className="icon-caption"><span>A little extra</span><span className="icon-index">03</span></div>
          </article>
        </div>
      </section>

      <footer className="footer">
        <a className="wordmark" href="#top"><span className="brand-stamp">c</span>crayonic<span className="wordmark-period">.</span></a>
        <span>Made with a little doodle energy.</span>
      </footer>
    </main>
  );
}
