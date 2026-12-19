"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

export default function ThemeToggle() {
  useEffect(() => {
    const theme: Theme = window.localStorage.getItem("avefold-theme") === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    const label = `Switch to ${theme === "dark" ? "light" : "dark"} theme`;
    const button = document.querySelector<HTMLButtonElement>(".theme-toggle");
    button?.setAttribute("aria-label", label);
    button?.setAttribute("title", label);
  }, []);

  function toggleTheme() {
    const currentTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const nextTheme: Theme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("avefold-theme", nextTheme);
    const button = document.querySelector<HTMLButtonElement>(".theme-toggle");
    button?.setAttribute("aria-label", `Switch to ${nextTheme === "dark" ? "light" : "dark"} theme`);
    button?.setAttribute("title", `Switch to ${nextTheme === "dark" ? "light" : "dark"} theme`);
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label="Switch to light theme"
      title="Switch to light theme"
    >
      <Sun className="theme-icon theme-icon--light" size={16} strokeWidth={1.5} aria-hidden="true" />
      <Moon className="theme-icon theme-icon--dark" size={16} strokeWidth={1.5} aria-hidden="true" />
      <span className="theme-label theme-label--light">LIGHT</span>
      <span className="theme-label theme-label--dark">DARK</span>
    </button>
  );
}
