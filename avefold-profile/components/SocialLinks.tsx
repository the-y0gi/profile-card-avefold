import { ArrowUpRight, Globe, Mail } from "lucide-react";
import { PROFILE_DATA, type ProfileLinkItem } from "@/lib/profileData";

function GitHubGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0.5C5.37 0.5 0 5.87 0 12.5c0 5.31 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.05-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.49 5.92.43.37.82 1.1.82 2.22 0 1.61-.01 2.9-.01 3.29 0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63 0.5 12 0.5Z" />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function renderIcon(id: ProfileLinkItem["id"]) {
  if (id === "github") return <GitHubGlyph />;
  if (id === "linkedin") return <LinkedInGlyph />;
  if (id === "portfolio") return <Globe size={13} strokeWidth={1.6} aria-hidden="true" />;
  return <Mail size={13} strokeWidth={1.6} aria-hidden="true" />;
}

interface SocialLinksProps {
  ids?: Array<ProfileLinkItem["id"]>;
  variant?: "inline" | "pills";
}

/**
 * Renders Yogesh Gadhewal's verified GitHub, LinkedIn, website, and email links.
 */
export default function SocialLinks({
  ids = ["github", "linkedin"],
  variant = "inline",
}: SocialLinksProps) {
  const items = PROFILE_DATA.links.filter((link) => ids.includes(link.id));

  return (
    <div className={`social-links social-links--${variant}`}>
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target={item.external ? "_blank" : undefined}
          rel={item.external ? "noreferrer noopener" : undefined}
          className={variant === "pills" ? "social-pill" : "social-inline-link"}
          aria-label={`${item.label}: ${item.handle}`}
        >
          {renderIcon(item.id)}
          <span>{item.label}</span>
          {item.external ? <ArrowUpRight size={11} strokeWidth={1.7} aria-hidden="true" /> : null}
        </a>
      ))}
    </div>
  );
}
