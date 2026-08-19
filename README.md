# Mohammed's Portfolio

A modern, responsive, and highly interactive personal portfolio website showcasing experience, projects, skills, and contact information.

## Features
- **Premium Visual Design:** Built with a custom vibrant aesthetic using modern CSS variables, glassmorphism, and sleek hover animations.
- **Dynamic Animations:** Features unique page-specific background animations (like gradients, auroras, and floating particles) along with scroll-triggered content reveals.
- **Responsive Layout:** Completely optimized for mobile and desktop viewing experiences using CSS Grid & Flexbox.
- **Name-Gated Verification System:** A custom entry-gate script.

## Tech Stack
- **HTML5:** Semantic architecture
- **CSS3:** Advanced styling, animations, and custom interactions
- **Vanilla JavaScript:** Event handling, navigation active states, and custom overlay behaviors.

## How to use
Simply clone or download this repository and open `index.html` in your favorite web browser to view the portfolio.

## Structure
- `index.html` - Home Page
- `about.html` - About Me & Stats
- `experience.html` - Work Experience, Volunteering, Languages & Interests
- `projects.html` - Portfolio Projects & Skills/Tools
- `contact.html` - Contact Links
- `admin.html` - Visitor log dashboard (not linked from the public nav; password-gated, see security note in the file)
- `style.css` - Centralized Styling & Animations
- `script.js` - Logic and Interactivity
- `firebase-config.js` - Shared Firebase project config, used by both `script.js` and `admin.html` so the keys only need to be set in one place
- `Mohammed-Alnajjar-CV.pdf` - Downloadable CV, linked from the homepage
- `pngs/altinbas-logo.png` - Altınbaş University logo, used on the About page

## Known open items
- `admin.html`'s login is a placeholder client-side password check, not real authentication — do not connect it to real visitor data until this is replaced (planned for Phase 2).
- The nav markup (`<nav>` + `.mobile-menu`) is duplicated across the five public pages rather than shared from one template, since the site has no build step. Keep it in sync manually when editing.
- The GitHub link on the Contact page still points to a placeholder URL (`github.com/yourname`) — swap in the real profile URL once it's confirmed.
- The site now spells the name "Mohammed" (per the CV) everywhere except the actual email address and LinkedIn URL, which are literal account identifiers and were left untouched.
