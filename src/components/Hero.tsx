"use client";

import Image from "next/image";
import { ArrowRight, Code2 } from "lucide-react";
import LinkedInIcon from "./LinkedInIcon";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <div className="status">
          <span className="status-dot" aria-hidden="true"></span>
          Available for freelance work
        </div>

        <p className="small-title">
          HELLO, I&apos;M PRINCE KEWAT
        </p>

        <h1>
          I build websites
          <br />
          that help you <span>grow.</span>
        </h1>

        <h2>Web developer &amp; freelancer</h2>

        <p className="hero-text">
          I work with people and small businesses to turn their ideas into
          clear, reliable websites. From the first conversation to launch,
          you&apos;ll work directly with me.
        </p>

        <div className="hero-buttons">
          <a href="#projects" className="primary-btn">
            See my work
            <ArrowRight size={18} />
          </a>

          <a href="#contact" className="secondary-btn">
            Let&apos;s talk
          </a>
        </div>

        <div className="socials">
          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <Code2 size={20} />
          </a>

          <a
            href="https://linkedin.com/in/prince-kewat"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <LinkedInIcon />
          </a>
        </div>
      </div>

      <div className="hero-profile">
        <div className="hero-photo">
          <Image
            src="/Software Engineer Coding at His Desk (2).png"
            alt="Prince Kewat"
            fill
            priority
            sizes="(max-width: 900px) 80vw, 36vw"
          />
        </div>
        <p className="hero-profile-caption">
          <strong>Prince Kewat</strong>
          <span>Web developer, working with clients worldwide</span>
        </p>
      </div>
    </section>
  );
}