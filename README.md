# NairoPath — Nairobi Inclusive Route & Transit Console

> **A zero-dependency, browser-native accessibility and urban mobility web application engineered for Nairobi's real-world transit and street conditions.**

NairoPath is a front-end web application built with **semantic HTML5, modern CSS3, and vanilla ES6+ JavaScript**, designed to run on low-cost mobile devices, tolerate spotty network conditions, and deploy effortlessly to **GitHub Pages** with no backend server required.

---

## Table of Contents

1. [Why NairoPath Matters](#why-nairopath-matters)
2. [Key Features](#key-features)
3. [Architecture & Design Principles](#architecture--design-principles)
4. [Project Structure](#project-structure)
5. [Running Locally & Deploying to GitHub Pages](#running-locally--deploying-to-github-pages)
6. [Accessibility & Browser APIs](#accessibility--browser-apis)
7. [Extending the Dataset & Roadmap](#extending-the-dataset--roadmap)
8. [Responsible Data & Limitations](#responsible-data--limitations)
9. [License](#license)

---

## Why NairoPath Matters

Navigating urban spaces like Nairobi presents daily friction that generic mapping tools rarely model:

* **Informal & Fast-Moving Transit:** Matatu stages, boarding points, and vehicle types vary widely in step height, door clearance, and crowd density.
* **Micro-Level Street Barriers:** High kerbs without ramps, broken drainage slabs, narrow or obstructed pavements, and uneven surfaces can turn a short walk into a major barrier.
* **Sensory & Communication Friction:** High street noise, bright outdoor glare, and rapid interactions make non-verbal cards, clear typography, and audio/haptic cues essential.
* **Connectivity & Device Constraints:** Many users rely on entry-level phones and intermittent mobile data, making lightweight, offline-friendly web apps far more accessible than heavy native downloads.

NairoPath treats inclusion as a **core engineering requirement** rather than an afterthought—combining practical routing weights, communication aids, sensory UI controls, and local hazard logging in one cohesive front-end codebase.

---

## Key Features

### 1. Need-Based Route Finder
* Select an origin and destination across Nairobi stops/landmarks and choose an accessibility profile (*Wheelchair / Step-Free Access*, *Low Vision / High Tactile Need*, or *Low Sensory / Quiet Route*).
* Inspect step-by-step guidance that highlights surface conditions, kerb/step details, crowd/noise context, and potential hazards.
* Listen to directions aloud using the **Web Speech API** (`window.speechSynthesis`) or share a trip summary via WhatsApp.

### 2. Non-Verbal "Express Cards"
* Large, high-contrast cards tailored for quick communication with conductors, drivers, or passersby (including Swahili/English phrasing for common boarding and assistance needs).
* One-tap speech playback to reinforce visual communication when helpful.

### 3. Adaptive Sensory & Display Controls
* Switch between high-contrast themes (such as daylight high-contrast and dark mode) and scale text size directly from the header.
* Built with **CSS Custom Properties** and `data-*` attributes for instant theme and typography changes without heavy runtime overhead.

### 4. Community Hazard Logger (`localStorage`)
* Log local street hazards (such as open drainage/broken slabs, unramped high kerbs, blocked pavements, or waterlogging) with location and notes.
* Persists entries locally in the browser using `localStorage` and renders user input safely via `textContent` to prevent XSS issues.

---

## Architecture & Design Principles

NairoPath intentionally avoids heavy front-end frameworks and build steps so learners and contributors can read, understand, and modify every line of code:

* **Zero External Runtime Dependencies:** Pure HTML, CSS, and ES6 modules (`<script type="module">`).
* **Keyboard & Screen-Reader First:** Includes a skip-to-content link, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), explicit form labels, `:focus-visible` outlines, and an `aria-live="assertive"` announcement region.
* **Graceful Feature Detection:** Checks browser support before invoking `window.speechSynthesis` or `navigator.vibrate`, ensuring safe behavior across desktop and mobile browsers.
* **Local-First Persistence:** Stores user preferences and hazard notes locally on the device without requiring user accounts or a paid backend.

---

## Project Structure

```text
nairopath/
├── index.html            # Semantic markup, views, and ARIA live region
├── css/
│   └── main.css          # Theme variables, layout, focus styles, and responsive rules
├── js/
│   ├── app.js            # State, navigation, route display, cards, and hazard logger
│   ├── data.js           # Sample Nairobi nodes and route segments with accessibility metadata
│   └── speech-haptics.js # Safe wrappers for Web Speech API and Haptic vibration cues
└── README.md             # Project documentation# nairopath
