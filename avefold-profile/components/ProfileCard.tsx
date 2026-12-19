"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";
import { PROFILE_DATA } from "@/lib/profileData";

const MATRIX_AVATAR_CELLS = [
  1, 1, 0, 1, 1,
  1, 0, 1, 0, 1,
  0, 1, 1, 1, 0,
  1, 0, 1, 0, 1,
  1, 1, 0, 1, 1,
];

/**
 * Interactive personal profile card presenting Yogesh Gadhewal's bio, role,
 * core technical skills, experience, projects, and verified GitHub/LinkedIn/email actions.
 */
export default function ProfileCard() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE_DATA.email);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE_DATA.email}`;
    }
  }

  return (
    <aside className="profile-card" id="profile" aria-label="Personal profile card">
      <div className="profile-card__header">
        <div className="profile-card__identity">
          <div className="profile-avatar" aria-hidden="true">
            <div className="profile-avatar__matrix">
              {MATRIX_AVATAR_CELLS.map((on, idx) => (
                <span key={idx} className={on ? "is-on" : undefined} />
              ))}
            </div>
            <span className="profile-avatar__initials">{PROFILE_DATA.initials}</span>
          </div>

          <div>
            <div className="profile-card__name-row">
              <h3>{PROFILE_DATA.name}</h3>
              <span className="profile-card__handle">{PROFILE_DATA.handle}</span>
            </div>
            <p className="profile-card__role">{PROFILE_DATA.role}</p>
            <p className="profile-card__tagline">{PROFILE_DATA.tagline}</p>
          </div>
        </div>

        <span className="profile-status-pill">
          <span className="status-dot" />
          <span>{PROFILE_DATA.availability}</span>
        </span>
      </div>

      <p className="profile-card__bio">{PROFILE_DATA.bio}</p>

      <div className="profile-card__meta-grid">
        <div className="profile-meta-block">
          <span className="profile-meta-label">CORE SKILLS</span>
          <div className="profile-tag-row">
            {PROFILE_DATA.coreSkills.map((skill) => (
              <span key={skill} className="profile-skill-tag is-core">
                {skill}
              </span>
            ))}
            {PROFILE_DATA.extendedStack.slice(0, 3).map((tech) => (
              <span key={tech} className="profile-skill-tag">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="profile-meta-block">
          <span className="profile-meta-label">CURRENT FOCUS &amp; RECENT BUILDS</span>
          <p className="profile-meta-value">{PROFILE_DATA.experience}</p>
          <p className="profile-meta-sub">{PROFILE_DATA.notableProjects.join(" · ")}</p>
        </div>
      </div>

      <div className="profile-card__footer">
        <SocialLinks ids={["github", "linkedin", "portfolio"]} variant="pills" />

        <div className="profile-email-actions">
          <button
            type="button"
            className="profile-copy-btn"
            onClick={copyEmail}
            aria-label={`Copy email address ${PROFILE_DATA.email}`}
          >
            {copied ? <Check size={12} strokeWidth={2} aria-hidden="true" /> : <Copy size={12} strokeWidth={1.7} aria-hidden="true" />}
            <span>{copied ? "EMAIL COPIED" : PROFILE_DATA.email}</span>
          </button>
          <a
            href={`mailto:${PROFILE_DATA.email}`}
            className="profile-mail-icon"
            aria-label={`Send email to ${PROFILE_DATA.email}`}
            title="Open email client"
          >
            <Mail size={13} strokeWidth={1.7} aria-hidden="true" />
          </a>
        </div>
      </div>
    </aside>
  );
}
