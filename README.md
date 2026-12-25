# CyberSafe

**CyberSafe** is a beginner-friendly, responsive cybersecurity awareness website built with clean HTML, CSS, and vanilla JavaScript. Designed with a modern dark navy theme and glowing blue and cyan accents, it helps everyday users recognize common online threats, adopt practical safety habits, and test their knowledge through an interactive quiz.

---

## Project Objectives

- Explain fundamental cybersecurity threats and safety practices in simple, accessible language.
- Provide an interactive learning experience without requiring frameworks, databases, or backend setup.
- Demonstrate clean front-end project organization using semantic **HTML5**, modern **CSS3** layouts and animations, and modular **vanilla JavaScript**.
- Deliver a responsive, accessible user interface that works smoothly across desktop, tablet, and mobile screens.

---

## Technologies Used

- **HTML5** — Semantic structure (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), accessible ARIA attributes, and inline SVG icons.
- **CSS3** — CSS custom properties, Flexbox and CSS Grid responsive layouts, glassmorphism cards, hover glow effects, smooth scrolling, and `@media` breakpoints (including `prefers-reduced-motion` support).
- **Vanilla JavaScript (ES6)** — DOM manipulation, event handling, `IntersectionObserver` scroll reveal animations, random tip generation, interactive quiz state management, and client-side form validation.

---

## Main Features

- **Responsive Navigation Bar:** Sticky glassmorphic navbar with **Home**, **Threats**, **Security Tips**, **Quiz**, and **Contact** links, active scroll highlighting, and a mobile hamburger menu.
- **Modern Hero Section:** Features the *"Stay Safe in the Digital World"* headline, introductory overview, **Get Started** call-to-action button, and an animated SVG cyber shield graphic.
- **Common Cyber Threats Cards:** Informative breakdown cards for **Phishing**, **Malware**, **Ransomware**, and **Social Engineering**, each with a concise defense tip.
- **Interactive Security Tips Section:**
  - **Quick Tip Generator:** Displays a random cybersecurity safety tip on every click without repeating the previous tip consecutively.
  - **Six Expandable Tip Cards:** Covers **Password Safety**, **Two-Factor Authentication**, **Phishing Awareness**, **Safe Browsing**, **Public Wi-Fi Safety**, and **Software Updates** with **Read More / Show Less** toggles revealing detailed explanations and practical recommendations.
- **10-Question CyberSafe Quiz:** Interactive beginner quiz with a live progress bar, instant feedback and explanations, final score calculation out of `10`, and a **Retake Quiz** button.
- **Contact Form with Validation:** Client-side validation for name, email format, and message content with clear status feedback.
- **Modern Footer:** Multi-column footer with quick links and a smooth **Back to top** link.

---

## Project Folder Structure

```text
cybersafe/
├── index.html   # Page structure, semantic sections, and inline SVG icons
├── style.css    # Dark navy/cyan styling, animations, and responsive breakpoints
├── script.js    # Interactive navigation, random tips, expandable cards, quiz, and form logic
└── README.md    # Project documentation
```

---

## How to Run the Website Locally

Because CyberSafe is built entirely with static HTML, CSS, and vanilla JavaScript, you can run it locally in seconds:

### Option 1: Open Directly in a Browser
1. Download or clone this repository to your computer.
2. Open the project folder and double-click `index.html` (or right-click and choose **Open with** your preferred web browser).

### Option 2: Run with VS Code Live Server (Recommended for Development)
1. Open the project folder in **Visual Studio Code**.
2. Install the **Live Server** extension if you do not have it yet.
3. Right-click `index.html` and select **Open with Live Server**.

### Option 3: Run Using Python's Built-In Local Server
If you have Python installed, run the following command inside the project directory:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

---

## Future Improvements

- Add a **Password Strength Checker** tool to help users practice creating strong passphrases safely in the browser.
- Add a **Phishing Email Spotter** mini-game where users identify red flags in sample messages.
- Save high quiz scores locally using `localStorage`.
- Connect the contact form to a backend endpoint or serverless form handler for live message delivery.
- Add multiple difficulty levels (Beginner and Intermediate) to the cybersecurity quiz.
