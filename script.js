// =========================================================
// CyberSafe 2.0 — Stay Safe. Stay Smart. Stay Secure.
// Vanilla JavaScript Architecture (Safe DOM + Local State)
// =========================================================

// Check in the browser console that JavaScript is connected
console.log("CyberSafe JavaScript is loaded!");

// Enable progressive scroll-reveal styling only when JS runs
document.documentElement.classList.add("js-ready");

// =========================================================
// 1. Safe Storage & Shared Application State
// =========================================================
const THEME_STORAGE_KEY = "cybersafe2_theme";
const STATE_STORAGE_KEY = "cybersafe2_state_v1";

function createDefaultState() {
  return {
    displayName: "Learner",
    studiedThreats: [],
    reviewedTips: [],
    toolsUsed: [],
    quizHistory: [],
    bestScores: {
      beginner: null,
      intermediate: null,
      advanced: null
    },
    badges: [],
    activities: []
  };
}

function safeReadStorage(key) {
  try {
    return window.localStorage ? window.localStorage.getItem(key) : null;
  } catch (err) {
    return null;
  }
}

function safeWriteStorage(key, value) {
  try {
    if (window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch (err) {
    // Gracefully ignore storage errors in restricted browser modes
  }
}

function loadAppState() {
  const raw = safeReadStorage(STATE_STORAGE_KEY);
  const defaults = createDefaultState();
  if (!raw) return defaults;

  try {
    const parsed = JSON.parse(raw);
    return {
      displayName: typeof parsed.displayName === "string" && parsed.displayName.trim()
        ? parsed.displayName.trim().slice(0, 30)
        : defaults.displayName,
      studiedThreats: Array.isArray(parsed.studiedThreats) ? parsed.studiedThreats : [],
      reviewedTips: Array.isArray(parsed.reviewedTips) ? parsed.reviewedTips : [],
      toolsUsed: Array.isArray(parsed.toolsUsed) ? parsed.toolsUsed : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      bestScores: Object.assign({}, defaults.bestScores, parsed.bestScores || {}),
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : []
    };
  } catch (err) {
    return defaults;
  }
}

let appState = loadAppState();

function saveAppState() {
  safeWriteStorage(STATE_STORAGE_KEY, JSON.stringify(appState));
}

function formatCurrentTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const mins = String(now.getMinutes()).padStart(2, "0");
  return hours + ":" + mins;
}

function logActivity(text) {
  appState.activities.unshift({
    text: text,
    time: formatCurrentTime()
  });
  if (appState.activities.length > 10) {
    appState.activities = appState.activities.slice(0, 10);
  }
  saveAppState();
}

function markToolUsed(toolId, label) {
  if (!appState.toolsUsed.includes(toolId)) {
    appState.toolsUsed.push(toolId);
  }
  logActivity(label);
  evaluateBadges();
  refreshDashboardAndProgress();
}

// =========================================================
// 2. Theme Switcher (Dark Navy / Light Mode)
// =========================================================
const themeToggleBtn = document.getElementById("theme-toggle");
const themeLabelEl = document.getElementById("theme-label");

function applyTheme(theme) {
  const isLight = theme === "light";
  document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
  if (themeToggleBtn) {
    themeToggleBtn.setAttribute("aria-pressed", String(isLight));
    themeToggleBtn.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }
  if (themeLabelEl) {
    themeLabelEl.textContent = isLight ? "Dark" : "Light";
  }
  safeWriteStorage(THEME_STORAGE_KEY, isLight ? "light" : "dark");
}

applyTheme(safeReadStorage(THEME_STORAGE_KEY) === "light" ? "light" : "dark");

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "light" ? "dark" : "light");
  });
}

// =========================================================
// 3. Responsive Mobile Navigation & Active Scroll Spy
// =========================================================
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");
const navLinks = document.querySelectorAll(".nav-link");

function closeMobileMenu() {
  if (!navMenu || !navToggle) return;
  navMenu.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", function () {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach(function (link) {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });
}

const pageSections = document.querySelectorAll("main section[id]");

function updateActiveNavLink() {
  const scrollPosition = window.scrollY + 130;
  let activeSectionId = "home";

  pageSections.forEach(function (section) {
    if (scrollPosition >= section.offsetTop) {
      activeSectionId = section.getAttribute("id");
    }
  });

  navLinks.forEach(function (link) {
    const href = link.getAttribute("href") || "";
    const targetId = href.replace("#", "");
    link.classList.toggle("active", targetId === activeSectionId);
  });
}

window.addEventListener("scroll", updateActiveNavLink, { passive: true });
updateActiveNavLink();

// =========================================================
// 4. Subtle Scroll Reveal Animations
// =========================================================
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  revealElements.forEach(function (element) {
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      element.classList.add("visible");
    } else {
      revealObserver.observe(element);
    }
  });
} else {
  revealElements.forEach(function (element) {
    element.classList.add("visible");
  });
}

// =========================================================
// 5. Threat Education Center Data & Safe Renderer (8 Threats)
// =========================================================
const THREAT_ICONS = {
  phishing:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>',
  ransomware:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path><circle cx="12" cy="16" r="1"></circle></svg>',
  malware:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a4 4 0 0 1 4 4v2h-8V6a4 4 0 0 1 4-4z"></path><rect x="6" y="8" width="12" height="12" rx="4"></rect><path d="M2 12h4"></path><path d="M18 12h4"></path></svg>',
  "social-engineering":
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
  "password-attacks":
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>',
  "identity-theft":
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="9" cy="10" r="2"></circle><line x1="15" y1="9" x2="18" y2="9"></line><line x1="15" y1="13" x2="18" y2="13"></line><path d="M6 16c1-2 5-2 6 0"></path></svg>',
  "public-wifi":
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>',
  "data-breaches":
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>'
};

const threatsData = [
  {
    id: "phishing",
    title: "Phishing Attacks",
    category: "human",
    badge: "Human & Deception",
    definition: "Deceptive emails, text messages, or fake websites impersonating trusted organizations to steal credentials or financial details.",
    howItWorks: "Attackers send mass or targeted lures with lookalike sender names and links to spoofed login forms that capture whatever you type.",
    warningSigns: [
      "Urgent threats such as 'Account suspended within 24 hours'",
      "Mismatched sender domains or lookalike misspelled web links",
      "Requests to confirm passwords, PINs, or one-time passcodes"
    ],
    example: "An SMS claiming a parcel delivery failed and asking you to pay a small redelivery fee on an unfamiliar link.",
    prevention: [
      "Navigate to official websites via bookmarks instead of email links",
      "Enable phishing-resistant Two-Factor Authentication (2FA)",
      "Inspect full sender email addresses carefully"
    ],
    ifAffected: [
      "Change your password immediately on the real service",
      "Revoke active sessions and contact your bank if payment details were entered",
      "Enable 2FA and monitor account activity closely"
    ]
  },
  {
    id: "ransomware",
    title: "Ransomware",
    category: "software",
    badge: "Software & Devices",
    definition: "Malicious software that encrypts files or locks entire systems and demands payment for a decryption key.",
    howItWorks: "Often enters through malicious email attachments, pirated software, or unpatched vulnerabilities, then rapidly encrypts local and connected drives.",
    warningSigns: [
      "Files suddenly failing to open with unfamiliar extension endings",
      "Ransom note files appearing on your desktop or inside folders",
      "Unexpectedly high disk activity or disabled security tools"
    ],
    example: "An employee opens an infected invoice attachment, locking shared project folders until a ransom demand appears on screen.",
    prevention: [
      "Maintain regular offline or versioned cloud backups (3-2-1 rule)",
      "Keep operating systems and software patched promptly",
      "Never run unverified macros or downloads from unknown sources"
    ],
    ifAffected: [
      "Disconnect the infected device from Wi-Fi and network cables immediately",
      "Do not pay the ransom—there is no guarantee files will be restored",
      "Clean or reinstall the system and restore from known clean backups"
    ]
  },
  {
    id: "malware",
    title: "Malware",
    category: "software",
    badge: "Software & Devices",
    definition: "Umbrella term for harmful software—including viruses, trojans, spyware, and adware—designed to harm devices or steal data.",
    howItWorks: "Disguises itself as useful downloads, cracked apps, or browser extensions and runs silently in the background to log keystrokes or compromise files.",
    warningSigns: [
      "Frequent browser redirects, unwanted toolbars, or pop-up ads",
      "Severe device slowdown, overheating, or unknown startup programs",
      "Antivirus warnings or security settings turning off on their own"
    ],
    example: "A fake 'Free Video Codec' pop-up installs spyware disguised as a media update.",
    prevention: [
      "Download software strictly from official vendor sites or app stores",
      "Keep built-in antivirus/defender protections active and updated",
      "Audit browser extensions and remove anything unnecessary"
    ],
    ifAffected: [
      "Disconnect from the internet if active data theft is suspected",
      "Run a full offline or deep security scan using trusted antivirus software",
      "Change critical passwords from a separate, clean device"
    ]
  },
  {
    id: "social-engineering",
    title: "Social Engineering",
    category: "human",
    badge: "Human & Deception",
    definition: "Psychological manipulation that exploits trust, authority, curiosity, or panic to trick people into breaking security rules.",
    howItWorks: "Instead of hacking software, attackers pretend to be IT support, managers, or bank staff to persuade victims into handing over codes or access.",
    warningSigns: [
      "Pressure to act secretly or skip normal verification steps",
      "Unsolicited calls asking you to install remote desktop software",
      "Requests for 6-digit verification codes sent to your phone"
    ],
    example: "A caller spoofing your bank's caller ID asks you to read back an SMS verification code to 'block fraud.'",
    prevention: [
      "Verify unexpected requests using an independent official phone number",
      "Never share one-time passcodes (OTPs) with anyone",
      "Pause whenever someone creates artificial urgency or fear"
    ],
    ifAffected: [
      "End contact immediately and alert your bank or IT support team",
      "Change compromised credentials and review recent account changes",
      "Remove any remote-access software installed during the call"
    ]
  },
  {
    id: "password-attacks",
    title: "Password Attacks",
    category: "accounts",
    badge: "Accounts & Data",
    definition: "Techniques such as credential stuffing, brute-force guessing, and dictionary attacks used to break into accounts.",
    howItWorks: "Automated tools test millions of common passwords or replay leaked username/password pairs from other websites across banking and email portals.",
    warningSigns: [
      "Unexpected login alerts or password reset emails you did not trigger",
      "Accounts locked due to repeated failed sign-in attempts",
      "Unknown devices appearing in your active login sessions"
    ],
    example: "Someone reuses a forum password for their primary email; after the forum leaks data, bots unlock their inbox.",
    prevention: [
      "Use a unique 12–16+ character passphrase for every single service",
      "Enable Two-Factor Authentication everywhere supported",
      "Use a password manager to generate and store complex passwords"
    ],
    ifAffected: [
      "Update the password immediately and switch all other accounts off any reused password",
      "Sign out all active sessions and enable 2FA",
      "Check recovery emails and phone numbers for unauthorized edits"
    ]
  },
  {
    id: "identity-theft",
    title: "Identity Theft",
    category: "accounts",
    badge: "Accounts & Data",
    definition: "Unauthorized use of your personal details—such as government IDs, financial numbers, or addresses—to impersonate you.",
    howItWorks: "Criminals combine stolen data from breaches, phishing, or overshared social profiles to open fraudulent accounts or make purchases in your name.",
    warningSigns: [
      "Unfamiliar bank charges, credit inquiries, or bills for services you never opened",
      "Notifications about tax filings or account applications you did not make",
      "Missing mail or sudden rejection from routine financial checks"
    ],
    example: "Using leaked personal records and public birthdate posts, an attacker opens a mobile phone line in a victim's name.",
    prevention: [
      "Limit personal details shared publicly on social media profiles",
      "Review bank statements regularly and freeze credit where available",
      "Shred sensitive physical documents and lock primary email with 2FA"
    ],
    ifAffected: [
      "Contact your bank and credit agencies immediately to place fraud alerts or freezes",
      "Document unauthorized activity and file an official identity theft report",
      "Secure email, banking, and government portal logins right away"
    ]
  },
  {
    id: "public-wifi",
    title: "Public Wi-Fi Risks",
    category: "network",
    badge: "Network Risks",
    definition: "Exposure to traffic interception, fake 'evil twin' hotspots, and local network snooping when using open public Wi-Fi.",
    howItWorks: "Open networks without strong encryption or isolation allow attackers on the same hotspot to set up spoofed network names or capture unencrypted traffic.",
    warningSigns: [
      "Two nearly identical free Wi-Fi network names at the same venue",
      "Browser certificate warnings when loading normal HTTPS websites",
      "Unexpected login prompts demanding social media or email credentials to connect"
    ],
    example: "An attacker creates 'Airport_Free_WiFi_5G' to lure travelers into routing traffic through their laptop.",
    prevention: [
      "Use mobile cellular data or a personal hotspot for banking and sensitive logins",
      "Confirm HTTPS lock indicators and never ignore browser certificate warnings",
      "Disable automatic Wi-Fi joining and public file sharing"
    ],
    ifAffected: [
      "Disconnect from the suspect Wi-Fi network immediately",
      "Change passwords for any sensitive account accessed during that session",
      "Scan your device and clear saved untrusted Wi-Fi networks"
    ]
  },
  {
    id: "data-breaches",
    title: "Data Breaches",
    category: "accounts",
    badge: "Accounts & Data",
    definition: "Security incidents where confidential records—such as emails, passwords, or payment details—are exposed or stolen from an organization.",
    howItWorks: "Attackers exploit misconfigured cloud databases, stolen employee credentials, or software flaws to copy stored user data.",
    warningSigns: [
      "Official breach notification emails from a service you use",
      "Spike in targeted phishing emails referencing real details from a service",
      "Alerts from password managers about compromised credentials"
    ],
    example: "An online store suffers a database leak, exposing customer email addresses and weakly hashed passwords.",
    prevention: [
      "Minimize unnecessary personal data shared with optional online services",
      "Use unique passwords per site so a breach stays isolated to one service",
      "Monitor accounts and enable 2FA on high-value services"
    ],
    ifAffected: [
      "Change your password on the breached service and anywhere else it was reused",
      "Watch closely for follow-up phishing using leaked details",
      "Review financial statements if payment information was involved"
    ]
  }
];

const threatsGridEl = document.getElementById("threats-grid");
const threatFilterBtns = document.querySelectorAll("[data-threat-filter]");
let activeThreatFilter = "all";

function createThreatBlock(heading, content, isList) {
  const block = document.createElement("div");
  block.className = "threat-block";
  const h4 = document.createElement("h4");
  h4.textContent = heading;
  block.appendChild(h4);

  if (isList) {
    const ul = document.createElement("ul");
    content.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });
    block.appendChild(ul);
  } else {
    const p = document.createElement("p");
    p.textContent = content;
    block.appendChild(p);
  }
  return block;
}

function renderThreats() {
  if (!threatsGridEl) return;
  threatsGridEl.innerHTML = "";

  threatsData.forEach(function (threat) {
    const isStudied = appState.studiedThreats.includes(threat.id);
    const matchesFilter = activeThreatFilter === "all" || threat.category === activeThreatFilter;

    const card = document.createElement("article");
    card.className = "threat-card" + (isStudied ? " is-studied" : "");
    card.hidden = !matchesFilter;

    const topRow = document.createElement("div");
    topRow.className = "threat-card-top";

    const iconWrap = document.createElement("div");
    iconWrap.className = "card-icon";
    // Static trusted SVG constant from THREAT_ICONS
    iconWrap.innerHTML = THREAT_ICONS[threat.id] || THREAT_ICONS.phishing;
    topRow.appendChild(iconWrap);

    if (isStudied) {
      const studiedPill = document.createElement("span");
      studiedPill.className = "studied-pill";
      studiedPill.textContent = "Studied";
      topRow.appendChild(studiedPill);
    }

    const badge = document.createElement("span");
    badge.className = "card-badge";
    badge.textContent = threat.badge;

    const title = document.createElement("h3");
    title.textContent = threat.title;

    const summary = document.createElement("p");
    summary.className = "threat-summary";
    summary.textContent = threat.definition;

    const details = document.createElement("div");
    details.className = "threat-details";
    details.id = "threat-detail-" + threat.id;
    details.setAttribute("aria-hidden", "true");

    const detailsInner = document.createElement("div");
    detailsInner.className = "threat-details-inner";
    detailsInner.appendChild(createThreatBlock("How It Works", threat.howItWorks, false));
    detailsInner.appendChild(createThreatBlock("Common Warning Signs", threat.warningSigns, true));
    detailsInner.appendChild(createThreatBlock("Real-World Example", threat.example, false));
    detailsInner.appendChild(createThreatBlock("Prevention Methods", threat.prevention, true));
    detailsInner.appendChild(createThreatBlock("What To Do If Affected", threat.ifAffected, true));
    details.appendChild(detailsInner);

    const actions = document.createElement("div");
    actions.className = "threat-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "btn btn-outline btn-sm";
    toggleBtn.textContent = "Learn More";
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-controls", details.id);

    toggleBtn.addEventListener("click", function () {
      const isOpen = card.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.textContent = isOpen ? "Hide Details" : "Learn More";
      details.setAttribute("aria-hidden", String(!isOpen));
    });

    const studyBtn = document.createElement("button");
    studyBtn.type = "button";
    studyBtn.className = isStudied ? "btn btn-outline btn-sm" : "btn btn-primary btn-sm";
    studyBtn.textContent = isStudied ? "Studied ✓" : "Mark as Studied";

    studyBtn.addEventListener("click", function () {
      const idx = appState.studiedThreats.indexOf(threat.id);
      if (idx === -1) {
        appState.studiedThreats.push(threat.id);
        logActivity("Studied threat module: " + threat.title);
      } else {
        appState.studiedThreats.splice(idx, 1);
      }
      evaluateBadges();
      saveAppState();
      renderThreats();
      refreshDashboardAndProgress();
    });

    actions.appendChild(toggleBtn);
    actions.appendChild(studyBtn);

    card.appendChild(topRow);
    card.appendChild(badge);
    card.appendChild(title);
    card.appendChild(summary);
    card.appendChild(details);
    card.appendChild(actions);

    threatsGridEl.appendChild(card);
  });
}

threatFilterBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    threatFilterBtns.forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    activeThreatFilter = btn.getAttribute("data-threat-filter") || "all";
    renderThreats();
  });
});

// =========================================================
// 6. Cybersecurity Toolkit (Password, Phishing, URL)
// =========================================================

// --- A. Password Strength Checker ---
const passwordInput = document.getElementById("password-check-input");
const passwordVisBtn = document.getElementById("password-visibility-btn");
const passwordCheckBtn = document.getElementById("password-check-btn");
const passwordClearBtn = document.getElementById("password-clear-btn");
const passwordLabel = document.getElementById("password-strength-label");
const passwordBar = document.getElementById("password-strength-bar");
const passwordResultBox = document.getElementById("password-result");
const passwordPresetBtns = document.querySelectorAll("[data-password-sample]");

function evaluatePasswordLocally(pwd) {
  if (!pwd) {
    return {
      empty: true
    };
  }

  let score = 0;
  const suggestions = [];
  const lowerPwd = pwd.toLowerCase();

  if (pwd.length >= 8) score += 1;
  else suggestions.push("Increase length to at least 12 characters.");

  if (pwd.length >= 12) score += 1;
  else if (pwd.length >= 8) suggestions.push("Aim for 12–16+ characters for stronger resistance.");

  if (pwd.length >= 16) score += 1;

  if (/[a-z]/.test(pwd)) score += 1;
  else suggestions.push("Add lowercase letters.");

  if (/[A-Z]/.test(pwd)) score += 1;
  else suggestions.push("Add uppercase letters.");

  if (/[0-9]/.test(pwd)) score += 1;
  else suggestions.push("Include numbers.");

  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  else suggestions.push("Include special characters (e.g. !, #, $, %).");

  const weakPatterns = ["password", "123456", "12345678", "qwerty", "admin", "letmein", "welcome", "cybersafe", "abc123"];
  const hasWeakWord = weakPatterns.some(function (word) {
    return lowerPwd.includes(word);
  });
  const hasRepeats = /(.)\1{2,}/.test(pwd);
  const hasSequential = /(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf)/i.test(pwd);

  if (hasWeakWord) {
    score = Math.max(1, score - 2);
    suggestions.push("Avoid common dictionary words or predictable phrases like 'password' or '123456'.");
  }
  if (hasRepeats) {
    score = Math.max(1, score - 1);
    suggestions.push("Avoid repeating the same character three or more times in a row.");
  }
  if (hasSequential) {
    score = Math.max(1, score - 1);
    suggestions.push("Avoid keyboard or number sequences such as '1234' or 'abcd'.");
  }

  let rating = "Very Weak";
  let barClass = "strength-weak";
  let pct = 20;

  if (score >= 6) {
    rating = "Very Strong";
    barClass = "strength-strong";
    pct = 100;
  } else if (score === 5) {
    rating = "Strong";
    barClass = "strength-strong";
    pct = 82;
  } else if (score === 4) {
    rating = "Fair";
    barClass = "strength-fair";
    pct = 58;
  } else if (score === 3) {
    rating = "Weak";
    barClass = "strength-weak";
    pct = 36;
  }

  return {
    empty: false,
    rating: rating,
    barClass: barClass,
    pct: pct,
    length: pwd.length,
    suggestions: suggestions
  };
}

function renderPasswordEvaluation(recordUsage) {
  if (!passwordInput || !passwordResultBox || !passwordLabel || !passwordBar) return;
  const pwd = passwordInput.value;
  const res = evaluatePasswordLocally(pwd);

  passwordResultBox.innerHTML = "";
  passwordBar.className = "meter-fill";

  if (res.empty) {
    passwordLabel.textContent = "Please enter a sample password";
    passwordBar.style.width = "0%";
    const err = document.createElement("p");
    err.className = "result-status invalid";
    err.textContent = "Input is empty. Enter a sample password to test locally.";
    passwordResultBox.appendChild(err);
    return;
  }

  passwordLabel.textContent = res.rating + " (" + res.length + " chars)";
  passwordBar.style.width = res.pct + "%";
  passwordBar.classList.add(res.barClass);

  const statusEl = document.createElement("span");
  statusEl.className = "result-status " + (res.pct >= 80 ? "risk-low" : res.pct >= 55 ? "risk-medium" : "risk-high");
  statusEl.textContent = "Assessment: " + res.rating;
  passwordResultBox.appendChild(statusEl);

  if (res.suggestions.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "result-list";
    res.suggestions.forEach(function (tip) {
      const li = document.createElement("li");
      li.textContent = tip;
      ul.appendChild(li);
    });
    passwordResultBox.appendChild(ul);
  } else {
    const okMsg = document.createElement("p");
    okMsg.textContent = "Great length and character diversity with no obvious weak patterns detected.";
    passwordResultBox.appendChild(okMsg);
  }

  const privacyNote = document.createElement("p");
  privacyNote.className = "result-note";
  privacyNote.textContent = "Privacy guarantee: Evaluated in memory only — never saved or sent anywhere.";
  passwordResultBox.appendChild(privacyNote);

  if (recordUsage) {
    markToolUsed("password-checker", "Evaluated sample password strength locally");
  }
}

if (passwordVisBtn && passwordInput) {
  passwordVisBtn.addEventListener("click", function () {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    passwordVisBtn.textContent = isPassword ? "Hide" : "Show";
    passwordVisBtn.setAttribute("aria-pressed", String(isPassword));
  });
}

if (passwordCheckBtn) {
  passwordCheckBtn.addEventListener("click", function () {
    renderPasswordEvaluation(true);
  });
}

if (passwordClearBtn && passwordInput && passwordResultBox && passwordBar && passwordLabel) {
  passwordClearBtn.addEventListener("click", function () {
    passwordInput.value = "";
    passwordLabel.textContent = "Waiting for input";
    passwordBar.style.width = "0%";
    passwordBar.className = "meter-fill";
    passwordResultBox.innerHTML = "";
    const p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = "Enter a sample password above to see character analysis and improvement tips.";
    passwordResultBox.appendChild(p);
  });
}

passwordPresetBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (!passwordInput) return;
    passwordInput.value = btn.getAttribute("data-password-sample") || "";
    renderPasswordEvaluation(true);
  });
});

// --- B. Phishing Awareness Checker ---
const phishingInput = document.getElementById("phishing-input");
const phishingAnalyzeBtn = document.getElementById("phishing-analyze-btn");
const phishingClearBtn = document.getElementById("phishing-clear-btn");
const phishingResultBox = document.getElementById("phishing-result");
const phishingPresetBtns = document.querySelectorAll("[data-phishing-sample]");

const PHISHING_SAMPLES = {
  suspicious:
    "URGENT: Dear Customer, your bank account has been suspended due to unusual activity! Verify your password and 6-digit OTP immediately within 24 hours at http://bit.ly/verify-bank-now or your funds will be locked.",
  safe:
    "Hi Sam, here is the weekly team meeting agenda for Thursday at 10 AM. Let me know if you want to add any updates before tomorrow."
};

function analyzePhishingText(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { empty: true };
  }

  const findings = [];
  let weight = 0;

  const rules = [
    {
      regex: /(urgent|immediately|within 24 hours|act now|final notice|suspended|locked|unauthorized)/i,
      label: "Urgency or threat language pressuring you to act before verifying.",
      points: 2
    },
    {
      regex: /(password|pin|otp|verification code|ssn|social security|credit card|bank account|routing number|verify your account)/i,
      label: "Requests for passwords, financial numbers, or verification codes.",
      points: 3
    },
    {
      regex: /(dear customer|dear user|valued member|dear account holder)/i,
      label: "Generic greeting instead of addressing you by your actual name.",
      points: 1
    },
    {
      regex: /(winner|claim your prize|gift card|wire transfer|refund pending|lottery)/i,
      label: "Too-good-to-be-true prize, refund, or unusual payment request.",
      points: 2
    },
    {
      regex: /(http:\/\/|bit\.ly|tinyurl\.com|t\.co\/|\b\d{1,3}(\.\d{1,3}){3}\b)/i,
      label: "Contains an unencrypted HTTP link, shortened URL, or raw IP address.",
      points: 2
    }
  ];

  rules.forEach(function (rule) {
    if (rule.regex.test(trimmed)) {
      findings.push(rule.label);
      weight += rule.points;
    }
  });

  let riskLabel = "Low Warning Indicators";
  let riskClass = "risk-low";

  if (weight >= 5) {
    riskLabel = "High Warning Signs";
    riskClass = "risk-high";
  } else if (weight >= 2) {
    riskLabel = "Moderate Warning Signs";
    riskClass = "risk-medium";
  }

  return {
    empty: false,
    riskLabel: riskLabel,
    riskClass: riskClass,
    findings: findings
  };
}

function renderPhishingAnalysis(recordUsage) {
  if (!phishingInput || !phishingResultBox) return;
  const res = analyzePhishingText(phishingInput.value);
  phishingResultBox.innerHTML = "";

  if (res.empty) {
    const err = document.createElement("p");
    err.className = "result-status invalid";
    err.textContent = "Please paste message or email text before analyzing.";
    phishingResultBox.appendChild(err);
    return;
  }

  const statusEl = document.createElement("span");
  statusEl.className = "result-status " + res.riskClass;
  statusEl.textContent = "Educational Risk Assessment: " + res.riskLabel;
  phishingResultBox.appendChild(statusEl);

  if (res.findings.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "result-list";
    res.findings.forEach(function (clue) {
      const li = document.createElement("li");
      li.textContent = clue;
      ul.appendChild(li);
    });
    phishingResultBox.appendChild(ul);
  } else {
    const p = document.createElement("p");
    p.textContent = "No common keyword warning signs were triggered in this text, though careful sender verification is still recommended.";
    phishingResultBox.appendChild(p);
  }

  const disclaimer = document.createElement("p");
  disclaimer.className = "result-note";
  disclaimer.textContent = "Disclaimer: This is an educational awareness tool, not a definitive malware or phishing detector.";
  phishingResultBox.appendChild(disclaimer);

  if (recordUsage) {
    markToolUsed("phishing-checker", "Analyzed message text in Phishing Checker");
  }
}

if (phishingAnalyzeBtn) {
  phishingAnalyzeBtn.addEventListener("click", function () {
    renderPhishingAnalysis(true);
  });
}

if (phishingClearBtn && phishingInput && phishingResultBox) {
  phishingClearBtn.addEventListener("click", function () {
    phishingInput.value = "";
    phishingResultBox.innerHTML = "";
    const p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = "Paste a message or load a sample above to view identified warning signs.";
    phishingResultBox.appendChild(p);
  });
}

phishingPresetBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (!phishingInput) return;
    const sampleKey = btn.getAttribute("data-phishing-sample");
    phishingInput.value = PHISHING_SAMPLES[sampleKey] || "";
    renderPhishingAnalysis(true);
  });
});

// --- C. URL Safety Awareness Checker ---
const urlInput = document.getElementById("url-check-input");
const urlCheckBtn = document.getElementById("url-check-btn");
const urlClearBtn = document.getElementById("url-clear-btn");
const urlResultBox = document.getElementById("url-result");
const urlPresetBtns = document.querySelectorAll("[data-url-sample]");

function inspectUrlLocally(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { empty: true };
  }

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return {
      invalid: false,
      protocol: trimmed.split(":")[0].toLowerCase() + ":",
      hostname: "(none)",
      warnings: ["Uses an executable or inline script scheme (" + trimmed.split(":")[0].toLowerCase() + ":) instead of a standard web address."],
      level: "High Structural Warning Signs",
      levelClass: "risk-high"
    };
  }

  const normalized = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) ? trimmed : "https://" + trimmed;
  let parsed;
  try {
    parsed = new URL(normalized);
  } catch (err) {
    return { invalid: true };
  }

  if (!parsed.hostname || !parsed.hostname.includes(".")) {
    // Allow IPv4 and bracketed IPv6 hosts to be flagged rather than silently rejected
    if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname) && !parsed.hostname.startsWith("[")) {
      return { invalid: true };
    }
  }

  const warnings = [];
  const host = parsed.hostname.toLowerCase();
  const hasExplicitHttp = /^http:\/\//i.test(trimmed);

  if (hasExplicitHttp || parsed.protocol === "http:") {
    warnings.push("Uses unencrypted HTTP instead of HTTPS—data sent on this connection is not encrypted in transit.");
  }

  if (trimmed.includes("@")) {
    warnings.push("Contains an '@' symbol, which attackers can use to disguise the true destination domain.");
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":")) {
    warnings.push("Uses a raw IP address instead of a recognizable domain name.");
  }

  if (host.includes("xn--")) {
    warnings.push("Contains Punycode ('xn--'), which can represent lookalike internationalized characters (homograph risk).");
  }

  const domainParts = host.split(".");
  if (domainParts.length >= 4) {
    warnings.push("Contains many subdomains (" + domainParts.length + " levels), which can hide the real root domain.");
  }

  const shorteners = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly", "rb.gy"];
  if (shorteners.includes(host)) {
    warnings.push("Uses a URL shortener, which hides the real destination until opened.");
  }

  if (/(login|verify|secure|update|account|bank|signin)/i.test(host) && host.includes("-")) {
    warnings.push("Domain mixes hyphenated security keywords (e.g. 'bank-verify'), common in lookalike phishing URLs.");
  }

  if (trimmed.length > 100) {
    warnings.push("Unusually long URL (" + trimmed.length + " characters), sometimes used to obscure parameters or redirects.");
  }

  let level = "No Structural Warning Signs Found";
  let levelClass = "risk-low";
  if (warnings.length >= 2) {
    level = "Multiple Structural Warning Signs";
    levelClass = "risk-high";
  } else if (warnings.length === 1) {
    level = "1 Structural Warning Sign Found";
    levelClass = "risk-medium";
  }

  return {
    empty: false,
    invalid: false,
    protocol: parsed.protocol,
    hostname: host,
    warnings: warnings,
    level: level,
    levelClass: levelClass
  };
}

function renderUrlInspection(recordUsage) {
  if (!urlInput || !urlResultBox) return;
  const res = inspectUrlLocally(urlInput.value);
  urlResultBox.innerHTML = "";

  if (res.empty) {
    const err = document.createElement("p");
    err.className = "result-status invalid";
    err.textContent = "Please enter a URL to inspect its structure.";
    urlResultBox.appendChild(err);
    return;
  }

  if (res.invalid) {
    const err = document.createElement("p");
    err.className = "result-status invalid";
    err.textContent = "Invalid URL format. Example format: https://example.org/login";
    urlResultBox.appendChild(err);
    return;
  }

  const statusEl = document.createElement("span");
  statusEl.className = "result-status " + res.levelClass;
  statusEl.textContent = res.level;
  urlResultBox.appendChild(statusEl);

  const meta = document.createElement("p");
  meta.textContent = "Parsed Protocol: " + res.protocol + " | Hostname: " + res.hostname;
  urlResultBox.appendChild(meta);

  if (res.warnings.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "result-list";
    res.warnings.forEach(function (warn) {
      const li = document.createElement("li");
      li.textContent = warn;
      ul.appendChild(li);
    });
    urlResultBox.appendChild(ul);
  } else {
    const info = document.createElement("p");
    info.textContent = "Uses HTTPS with clean domain structure and no obvious formatting tricks detected.";
    urlResultBox.appendChild(info);
  }

  const disclaimer = document.createElement("p");
  disclaimer.className = "result-note";
  disclaimer.textContent =
    "Safety Notice: Submitted URLs are never visited or fetched. Having zero detected warning signs does NOT mean a URL is safe.";
  urlResultBox.appendChild(disclaimer);

  if (recordUsage) {
    markToolUsed("url-checker", "Inspected URL formatting locally");
  }
}

if (urlCheckBtn) {
  urlCheckBtn.addEventListener("click", function () {
    renderUrlInspection(true);
  });
}

if (urlClearBtn && urlInput && urlResultBox) {
  urlClearBtn.addEventListener("click", function () {
    urlInput.value = "";
    urlResultBox.innerHTML = "";
    const p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = "Enter a URL to inspect its structure without visiting the page.";
    urlResultBox.appendChild(p);
  });
}

urlPresetBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (!urlInput) return;
    urlInput.value = btn.getAttribute("data-url-sample") || "";
    renderUrlInspection(true);
  });
});

// =========================================================
// 7. Security Tips Center (Quick Tip + Category Filters + Read More)
// =========================================================
const tipButton = document.getElementById("tip-btn");
const tipDisplay = document.getElementById("tip-display");

const safetyTips = [
  "Tip: Use strong, unique passwords for every account.",
  "Tip: Turn on Two-Factor Authentication (2FA) on your email and banking accounts.",
  "Tip: Never click urgent login links in unexpected emails or text messages.",
  "Tip: Keep your browser, phone, and computer updated to patch security bugs.",
  "Tip: Back up important files regularly so ransomware cannot hold your data hostage.",
  "Tip: Check for https:// and exact website spelling before entering any password.",
  "Tip: Avoid banking or entering private details on open public Wi-Fi networks.",
  "Tip: Never share a one-time 6-digit verification code with someone who calls or texts you.",
  "Tip: Use a trusted password manager instead of writing passwords in plain text files.",
  "Tip: Remove unused apps and browser extensions you no longer trust or need.",
  "Tip: Lock your phone with a 6+ digit PIN and turn on automatic screen lock.",
  "Tip: Keep personal birthdates and real-time travel plans private on social media."
];

let lastTipIndex = -1;

if (tipButton && tipDisplay) {
  tipButton.addEventListener("click", function () {
    let randomIndex = Math.floor(Math.random() * safetyTips.length);
    if (safetyTips.length > 1 && randomIndex === lastTipIndex) {
      randomIndex = (randomIndex + 1) % safetyTips.length;
    }
    lastTipIndex = randomIndex;
    tipDisplay.textContent = safetyTips[randomIndex];

    tipDisplay.classList.remove("tip-pop");
    void tipDisplay.offsetWidth;
    tipDisplay.classList.add("tip-pop");

    logActivity("Viewed a random quick security tip");
    refreshDashboardAndProgress();
  });
}

const tipCards = document.querySelectorAll("#tips-grid .tip-card");
const readMoreButtons = document.querySelectorAll(".tip-read-more-btn");

readMoreButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const card = button.closest(".tip-card");
    const detailId = button.getAttribute("aria-controls");
    const detailPanel = detailId ? document.getElementById(detailId) : null;
    if (!card) return;

    const isOpen = card.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
    button.textContent = isOpen ? "Show Less" : "Read More";
    if (detailPanel) {
      detailPanel.setAttribute("aria-hidden", String(!isOpen));
    }

    const tipId = card.getAttribute("data-tip-id");
    if (isOpen && tipId && !appState.reviewedTips.includes(tipId)) {
      appState.reviewedTips.push(tipId);
      const heading = card.querySelector("h3");
      logActivity("Reviewed security tip: " + (heading ? heading.textContent : tipId));
      evaluateBadges();
      saveAppState();
      refreshDashboardAndProgress();
    }
  });
});

const tipFilterBtns = document.querySelectorAll("[data-tip-filter]");
tipFilterBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    tipFilterBtns.forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    const category = btn.getAttribute("data-tip-filter") || "all";

    tipCards.forEach(function (card) {
      const cardCat = card.getAttribute("data-tip-category");
      card.hidden = category !== "all" && cardCat !== category;
    });
  });
});

// =========================================================
// 8. Cybersecurity Knowledge Center (Searchable Glossary)
// =========================================================
const glossaryData = [
  { term: "IP Address", category: "networking", level: "Beginner", definition: "A numerical label assigned to each device connected to a computer network for identification and routing." },
  { term: "DNS (Domain Name System)", category: "networking", level: "Beginner", definition: "The internet's directory system that translates human-friendly domain names like example.org into IP addresses." },
  { term: "VPN (Virtual Private Network)", category: "networking", level: "Intermediate", definition: "Creates an encrypted tunnel between your device and a VPN server to protect traffic on untrusted networks." },
  { term: "HTTPS & TLS", category: "encryption", level: "Beginner", definition: "Secure web communication that uses Transport Layer Security (TLS) encryption to protect data sent between browser and site." },
  { term: "Symmetric vs. Asymmetric Encryption", category: "encryption", level: "Intermediate", definition: "Symmetric encryption uses one shared secret key; asymmetric encryption uses a public/private key pair for secure exchange." },
  { term: "Cryptographic Hashing", category: "encryption", level: "Intermediate", definition: "A one-way mathematical transformation turning data into a fixed-length fingerprint, used to verify integrity and store passwords safely." },
  { term: "End-to-End Encryption (E2EE)", category: "encryption", level: "Intermediate", definition: "Messaging protection where only the sender and intended recipient hold the keys to decrypt message content." },
  { term: "Multi-Factor Authentication (MFA)", category: "authentication", level: "Beginner", definition: "Requires two or more independent proofs of identity (password, authenticator app, or hardware key) before granting access." },
  { term: "Single Sign-On (SSO)", category: "authentication", level: "Intermediate", definition: "Allows users to authenticate once with a central identity provider to access multiple connected applications securely." },
  { term: "Credential Stuffing", category: "authentication", level: "Intermediate", definition: "Automated attack where leaked username/password combinations from one breach are tested across many other websites." },
  { term: "Firewall", category: "firewalls", level: "Beginner", definition: "A network security barrier that inspects incoming and outgoing traffic and blocks unauthorized connections based on rules." },
  { term: "IDS / IPS", category: "firewalls", level: "Advanced", definition: "Intrusion Detection Systems alert on suspicious activity; Intrusion Prevention Systems actively block detected attacks." },
  { term: "Zero Trust Architecture", category: "firewalls", level: "Advanced", definition: "Security model built on 'never trust, always verify,' requiring strict authentication and least privilege for every request." },
  { term: "Trojan Horse", category: "malware", level: "Beginner", definition: "Malicious software disguised as a legitimate application or useful file to trick users into installing it." },
  { term: "Spyware & Keylogger", category: "malware", level: "Beginner", definition: "Hidden software that secretly monitors user activity, screenshots, or keystrokes to steal confidential information." },
  { term: "Botnet", category: "malware", level: "Intermediate", definition: "A network of malware-infected devices remotely controlled by attackers to send spam or launch DDoS attacks." },
  { term: "Least Privilege", category: "fundamentals", level: "Intermediate", definition: "Core security principle granting users and programs only the minimum permissions necessary to perform their task." },
  { term: "Defense in Depth", category: "fundamentals", level: "Intermediate", definition: "Layering multiple independent security controls (passwords, MFA, updates, backups, firewalls) so no single failure compromises everything." },
  { term: "Vulnerability vs. Exploit", category: "fundamentals", level: "Intermediate", definition: "A vulnerability is a weakness in software or configuration; an exploit is the code or method used to take advantage of it." },
  { term: "Patch Management", category: "fundamentals", level: "Beginner", definition: "The ongoing process of applying vendor updates to fix known bugs and security flaws promptly." }
];

const glossarySearchInput = document.getElementById("glossary-search");
const glossaryClearBtn = document.getElementById("glossary-clear-btn");
const glossaryFilterBtns = document.querySelectorAll("[data-glossary-filter]");
const glossaryGridEl = document.getElementById("glossary-grid");
const glossaryCountEl = document.getElementById("glossary-count");

let activeGlossaryCategory = "all";
let glossarySearchQuery = "";

function renderGlossary() {
  if (!glossaryGridEl) return;
  glossaryGridEl.innerHTML = "";

  const normalizedQuery = glossarySearchQuery.trim().toLowerCase();
  const filtered = glossaryData.filter(function (entry) {
    const matchesCat = activeGlossaryCategory === "all" || entry.category === activeGlossaryCategory;
    const matchesText =
      !normalizedQuery ||
      entry.term.toLowerCase().includes(normalizedQuery) ||
      entry.definition.toLowerCase().includes(normalizedQuery) ||
      entry.level.toLowerCase().includes(normalizedQuery);
    return matchesCat && matchesText;
  });

  if (glossaryCountEl) {
    glossaryCountEl.textContent = "Showing " + filtered.length + " of " + glossaryData.length + " security terms";
  }

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "glossary-empty";
    empty.textContent = "No matching cybersecurity terms found. Try clearing your search or choosing 'All Topics'.";
    glossaryGridEl.appendChild(empty);
    return;
  }

  filtered.forEach(function (entry) {
    const card = document.createElement("article");
    card.className = "glossary-card";

    const meta = document.createElement("div");
    meta.className = "glossary-meta";

    const catSpan = document.createElement("span");
    catSpan.textContent = entry.category;
    const levelSpan = document.createElement("span");
    levelSpan.textContent = entry.level;
    meta.appendChild(catSpan);
    meta.appendChild(levelSpan);

    const h3 = document.createElement("h3");
    h3.textContent = entry.term;

    const p = document.createElement("p");
    p.textContent = entry.definition;

    card.appendChild(meta);
    card.appendChild(h3);
    card.appendChild(p);
    glossaryGridEl.appendChild(card);
  });
}

if (glossarySearchInput) {
  glossarySearchInput.addEventListener("input", function () {
    glossarySearchQuery = glossarySearchInput.value;
    renderGlossary();
    if (glossarySearchQuery.trim().length >= 2 && !appState.toolsUsed.includes("knowledge-center")) {
      markToolUsed("knowledge-center", "Searched Cybersecurity Knowledge Center");
    }
  });
}

if (glossaryClearBtn && glossarySearchInput) {
  glossaryClearBtn.addEventListener("click", function () {
    glossarySearchInput.value = "";
    glossarySearchQuery = "";
    activeGlossaryCategory = "all";
    glossaryFilterBtns.forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-glossary-filter") === "all");
    });
    renderGlossary();
  });
}

glossaryFilterBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    glossaryFilterBtns.forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    activeGlossaryCategory = btn.getAttribute("data-glossary-filter") || "all";
    renderGlossary();
    if (!appState.toolsUsed.includes("knowledge-center")) {
      markToolUsed("knowledge-center", "Explored Cybersecurity Knowledge Center");
    }
  });
});

// =========================================================
// 9. Advanced Leveled Quiz System (30 Original Questions)
// =========================================================
const quizQuestionBank = {
  beginner: [
    {
      question: "You receive an urgent email claiming your bank account is locked and asking you to click a link to verify your password. What is this likely to be?",
      options: ["A routine system backup", "A phishing attack", "Two-factor authentication"],
      correctIndex: 1,
      explanation: "Phishing messages use fake urgency to trick you into entering login details on a spoofed site."
    },
    {
      question: "Which security habit adds a second layer of protection even if someone guesses or steals your password?",
      options: ["Enabling Two-Factor Authentication (2FA)", "Using your birthday in your password", "Saving passwords in a public text file"],
      correctIndex: 0,
      explanation: "2FA requires an extra verification step, such as an authenticator code, before granting access."
    },
    {
      question: "What does ransomware typically do after infecting a device?",
      options: ["Speeds up your internet connection", "Locks or encrypts your files and demands payment", "Automatically updates your operating system"],
      correctIndex: 1,
      explanation: "Ransomware locks access to your files and demands payment, making regular backups essential."
    },
    {
      question: "A pop-up on an unfamiliar website claims your computer has 15 viruses and asks you to download a 'Free Cleaner.' What should you do?",
      options: ["Download and run the cleaner immediately", "Enter your email for a free scan", "Close the tab without downloading anything"],
      correctIndex: 2,
      explanation: "Fake virus pop-ups are a common trap used to trick people into installing malware."
    },
    {
      question: "Someone calls pretending to be IT support and asks for the 6-digit verification code just texted to your phone. How should you respond?",
      options: ["Share the code so they can fix the issue", "Refuse to share the code and verify via an official channel", "Send them your password too"],
      correctIndex: 1,
      explanation: "This is social engineering—never share one-time verification codes with anyone."
    },
    {
      question: "Why is it risky to reuse the same password across multiple websites?",
      options: ["Websites delete duplicate passwords", "If one site suffers a data breach, attackers can try that password elsewhere", "Long passwords stop working after one month"],
      correctIndex: 1,
      explanation: "Unique passwords stop a single website breach from compromising your email, banking, and other accounts."
    },
    {
      question: "Why should you install operating system and browser updates promptly?",
      options: ["Updates patch security flaws that attackers could exploit", "Updates remove the need for passcodes", "Updates disable your firewall"],
      correctIndex: 0,
      explanation: "Updates fix known security vulnerabilities so malware cannot exploit outdated software."
    },
    {
      question: "What is the safest approach when connected to free public Wi-Fi at a café or airport?",
      options: ["Log into online banking immediately", "Turn off your screen lock", "Avoid entering sensitive passwords or banking details on untrusted networks"],
      correctIndex: 2,
      explanation: "Open public networks can expose unencrypted traffic or host fake twin hotspots."
    },
    {
      question: "Before clicking a link in an unexpected email, how can you verify where it goes?",
      options: ["Click it quickly to see what loads", "Hover over the link to inspect the domain or visit the official site manually", "Forward it to friends first"],
      correctIndex: 1,
      explanation: "Checking the actual destination domain—or typing the official URL yourself—avoids lookalike traps."
    },
    {
      question: "Which habit best protects precious photos and documents from ransomware or drive failure?",
      options: ["Keeping regular backups on an external drive or trusted cloud storage", "Leaving every file only on the desktop", "Turning off antivirus protection"],
      correctIndex: 0,
      explanation: "Regular backups ensure you can restore your data without paying a ransom."
    }
  ],
  intermediate: [
    {
      question: "What does HTTPS with TLS encryption protect while you browse a website?",
      options: ["It guarantees the site owner is completely honest", "It encrypts data traveling between your browser and the web server", "It removes all malware from your computer"],
      correctIndex: 1,
      explanation: "HTTPS encrypts traffic in transit, though criminals can still get HTTPS certificates for phishing sites—so always check the domain name too."
    },
    {
      question: "What is 'credential stuffing'?",
      options: ["Creating a password with 20 characters", "Using automated bots to test leaked username/password pairs across many websites", "Encrypting a USB flash drive"],
      correctIndex: 1,
      explanation: "Credential stuffing relies on password reuse across sites after a data breach occurs."
    },
    {
      question: "Which 2FA method is generally stronger against SIM-swapping attacks?",
      options: ["SMS text message codes", "Authenticator app (TOTP) or hardware security key", "Answering your mother's maiden name"],
      correctIndex: 1,
      explanation: "Authenticator apps and hardware keys are bound to your device rather than a phone number that could be SIM-swapped."
    },
    {
      question: "What is an 'evil twin' attack on public Wi-Fi?",
      options: ["A duplicate hard drive backup", "A rogue Wi-Fi hotspot using a similar name to a legitimate venue network", "Two browsers open at once"],
      correctIndex: 1,
      explanation: "Attackers set up fake hotspots with names like 'Cafe_Guest_Free' to intercept user traffic."
    },
    {
      question: "In the 3-2-1 backup strategy, what does the '1' represent?",
      options: ["1 password for all drives", "At least 1 copy stored off-site or offline disconnected from daily threats", "1 backup every ten years"],
      correctIndex: 1,
      explanation: "Having at least one off-site or offline backup ensures ransomware on your main network cannot encrypt every copy."
    },
    {
      question: "Why is protecting your primary email inbox with a unique password and 2FA especially critical?",
      options: ["Email stores large video files", "Password reset links for most other accounts are sent to your primary email", "Email slows down phishing websites"],
      correctIndex: 1,
      explanation: "Control of your primary email often lets attackers reset passwords on banking, social, and shopping accounts."
    },
    {
      question: "What is a Trojan horse in cybersecurity?",
      options: ["A hardware firewall appliance", "Malware disguised as legitimate or useful software", "An automatic browser update"],
      correctIndex: 1,
      explanation: "Trojans trick users into installing them by pretending to be harmless apps or tools."
    },
    {
      question: "What warning sign does a URL containing 'https://trustedbank.com@evil.example' represent?",
      options: ["A fast content delivery network", "Userinfo '@' obfuscation trying to hide that the actual host is evil.example", "Automatic 2FA login"],
      correctIndex: 1,
      explanation: "In URL syntax, text before '@' can act as a username while the browser actually connects to the domain after '@'."
    },
    {
      question: "Why does the Principle of Least Privilege reduce risk?",
      options: ["Everyone receives administrator rights", "Accounts and apps receive only the minimum permissions needed, limiting damage if compromised", "Passwords are stored in plain text"],
      correctIndex: 1,
      explanation: "Restricting unnecessary permissions prevents a compromised standard account or app from taking over the whole system."
    },
    {
      question: "How does a password manager improve security for everyday users?",
      options: ["It replaces the need for HTTPS", "It generates and stores unique, complex passwords per site so you never have to reuse them", "It stops your ISP from seeing domains"],
      correctIndex: 1,
      explanation: "Password managers make strong, unique passwords effortless across dozens of accounts."
    }
  ],
  advanced: [
    {
      question: "Why is cryptographic hashing (such as bcrypt or Argon2) preferred over simple encryption when servers store user passwords?",
      options: ["Hashing can easily be reversed to email the password back", "Hashing is one-way, so original passwords cannot simply be decrypted if the database leaks", "Hashing compresses passwords into smaller images"],
      correctIndex: 1,
      explanation: "Slow, salted one-way hashing protects stored passwords even if attackers steal the password database."
    },
    {
      question: "What is a homograph (IDN) phishing attack using Punycode like 'xn--'?",
      options: ["Using visually similar characters from different alphabets to mimic a trusted domain name", "Sending large video attachments", "Blocking port 443 on a router"],
      correctIndex: 0,
      explanation: "Homograph attacks substitute lookalike Unicode characters to spoof legitimate domain names."
    },
    {
      question: "Which security philosophy assumes breach and requires continuous verification regardless of whether traffic comes from inside or outside the network?",
      options: ["Castle-and-moat perimeter trust", "Zero Trust Architecture", "Security through obscurity"],
      correctIndex: 1,
      explanation: "Zero Trust eliminates implicit trust based solely on network location and verifies every access request."
    },
    {
      question: "What is the key difference between an IDS and an IPS?",
      options: ["An IDS monitors and alerts on suspicious traffic; an IPS can actively block or drop malicious traffic inline", "An IDS encrypts hard drives; an IPS generates passwords", "There is no difference"],
      correctIndex: 0,
      explanation: "Intrusion Detection Systems (IDS) observe and alert, while Intrusion Prevention Systems (IPS) sit inline to stop threats."
    },
    {
      question: "Why can FIDO2 / WebAuthn security keys defeat real-time proxy phishing sites where TOTP codes might fail?",
      options: ["Security keys memorize the user's banking PIN", "Cryptographic responses are cryptographically bound to the exact origin domain in the browser", "Security keys disable JavaScript"],
      correctIndex: 1,
      explanation: "Origin-bound public-key credentials refuse to sign authentication challenges for lookalike phishing domains."
    },
    {
      question: "What does 'Defense in Depth' mean when designing personal or organizational security?",
      options: ["Relying entirely on one very expensive firewall", "Combining multiple independent layers of defense (patching, MFA, network filtering, backups)", "Hiding server IP addresses without passwords"],
      correctIndex: 1,
      explanation: "Layered controls ensure that if one safeguard fails, remaining layers still limit or prevent impact."
    },
    {
      question: "Why is setting 'textContent' safer than assigning untrusted user input into 'innerHTML' in web apps?",
      options: ["textContent executes JavaScript faster", "textContent treats input strictly as plain text, preventing Cross-Site Scripting (XSS) HTML/script execution", "innerHTML encrypts user input automatically"],
      correctIndex: 1,
      explanation: "Using textContent prevents browsers from parsing untrusted input as executable HTML or script tags."
    },
    {
      question: "In DNS security, what risk does DNS spoofing / cache poisoning pose?",
      options: ["It slows down keyboard typing", "It tricks clients into resolving a legitimate domain name to a malicious IP address", "It deletes local browser bookmarks"],
      correctIndex: 1,
      explanation: "If DNS resolution is poisoned, users typing a real domain can be silently routed to an attacker-controlled server."
    },
    {
      question: "What is a 'zero-day vulnerability'?",
      options: ["A security flaw that has already been patched for 30 days", "A newly discovered flaw for which the vendor has not yet released a patch", "A password that expires at midnight"],
      correctIndex: 1,
      explanation: "Vendors have had 'zero days' to fix a zero-day flaw, making defense-in-depth and least privilege crucial."
    },
    {
      question: "During incident response after a suspected ransomware compromise, why should you isolate an affected endpoint from the network before wiping or analyzing?",
      options: ["To stop lateral spread to shared drives and other devices while preserving evidence", "To speed up file encryption", "To allow remote attackers to reconnect"],
      correctIndex: 0,
      explanation: "Network isolation prevents malware from spreading laterally across shared folders and neighboring machines."
    }
  ]
};

function shuffleArray(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

const quizLevelBtns = document.querySelectorAll("[data-quiz-level]");
const quizProgressEl = document.getElementById("quiz-progress");
const quizLevelBadgeEl = document.getElementById("quiz-level-badge");
const quizScoreEl = document.getElementById("quiz-score");
const quizBarFillEl = document.getElementById("quiz-bar-fill");
const quizNavDotsEl = document.getElementById("quiz-nav-dots");
const quizQuestionEl = document.getElementById("quiz-question");
const quizOptionsEl = document.getElementById("quiz-options");
const quizFeedbackEl = document.getElementById("quiz-feedback");
const quizSummaryEl = document.getElementById("quiz-summary");
const quizPrevBtn = document.getElementById("quiz-prev-btn");
const quizNextBtn = document.getElementById("quiz-next-btn");
const quizFinishBtn = document.getElementById("quiz-finish-btn");
const quizRestartBtn = document.getElementById("quiz-restart-btn");

let currentQuizLevel = "beginner";
let activeQuestions = [];
let quizUserAnswers = []; // stores selected option index or null
let quizIndex = 0;
let quizScore = 0;
let quizAttemptRecorded = false;

function capitalizeWord(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getQuizPerformanceMessage(pct) {
  if (pct >= 90) return "Outstanding mastery! You consistently recognize subtle threats and apply strong security controls.";
  if (pct >= 70) return "Solid performance! You understand core cybersecurity concepts and spotted most risks.";
  if (pct >= 50) return "Good foundation! Review the Threat Education Center and Security Tips to sharpen weak areas.";
  return "Great starting point! Take time to study the Threats and Knowledge Center sections, then retake this quiz.";
}

function startQuiz(level) {
  currentQuizLevel = quizQuestionBank[level] ? level : "beginner";
  activeQuestions = shuffleArray(quizQuestionBank[currentQuizLevel]);
  quizUserAnswers = new Array(activeQuestions.length).fill(null);
  quizIndex = 0;
  quizScore = 0;
  quizAttemptRecorded = false;

  quizLevelBtns.forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-quiz-level") === currentQuizLevel);
  });

  if (quizSummaryEl) {
    quizSummaryEl.hidden = true;
    quizSummaryEl.innerHTML = "";
  }

  renderQuizQuestion();
}

function renderQuizNavDots() {
  if (!quizNavDotsEl) return;
  quizNavDotsEl.innerHTML = "";

  activeQuestions.forEach(function (q, idx) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "quiz-dot-btn";
    dot.textContent = String(idx + 1);
    dot.setAttribute("aria-label", "Go to question " + (idx + 1));

    if (idx === quizIndex) {
      dot.classList.add("current");
    }

    const ans = quizUserAnswers[idx];
    if (ans !== null) {
      dot.classList.add(ans === q.correctIndex ? "answered-correct" : "answered-wrong");
    }

    dot.addEventListener("click", function () {
      quizIndex = idx;
      renderQuizQuestion();
    });

    quizNavDotsEl.appendChild(dot);
  });
}

function renderQuizQuestion() {
  if (!quizQuestionEl || !quizOptionsEl || activeQuestions.length === 0) return;

  const current = activeQuestions[quizIndex];
  const selectedAnswer = quizUserAnswers[quizIndex];
  const isAnswered = selectedAnswer !== null;
  const total = activeQuestions.length;

  quizProgressEl.textContent = "Question " + (quizIndex + 1) + " of " + total;
  if (quizLevelBadgeEl) {
    quizLevelBadgeEl.textContent = capitalizeWord(currentQuizLevel);
  }
  quizScoreEl.textContent = "Score: " + quizScore;
  quizBarFillEl.style.width = ((quizIndex + 1) / total) * 100 + "%";

  quizQuestionEl.textContent = current.question;
  quizOptionsEl.innerHTML = "";
  quizFeedbackEl.textContent = "";
  quizFeedbackEl.className = "quiz-feedback";

  current.options.forEach(function (optionText, optionIndex) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    button.textContent = optionText;

    if (isAnswered) {
      button.disabled = true;
      if (optionIndex === current.correctIndex) {
        button.classList.add("correct");
      } else if (optionIndex === selectedAnswer) {
        button.classList.add("incorrect");
      }
    } else {
      button.addEventListener("click", function () {
        handleQuizAnswer(optionIndex);
      });
    }

    quizOptionsEl.appendChild(button);
  });

  if (isAnswered) {
    const wasCorrect = selectedAnswer === current.correctIndex;
    quizFeedbackEl.textContent = (wasCorrect ? "Correct! " : "Not quite. ") + current.explanation;
    quizFeedbackEl.className = "quiz-feedback " + (wasCorrect ? "correct" : "incorrect");
  }

  const allAnswered = quizUserAnswers.every(function (a) {
    return a !== null;
  });

  if (quizPrevBtn) quizPrevBtn.hidden = quizIndex === 0;
  if (quizNextBtn) quizNextBtn.hidden = quizIndex >= total - 1;
  if (quizFinishBtn) quizFinishBtn.hidden = !allAnswered || quizAttemptRecorded;
  if (quizRestartBtn) quizRestartBtn.hidden = !allAnswered;

  renderQuizNavDots();
}

function handleQuizAnswer(selectedIndex) {
  if (quizUserAnswers[quizIndex] !== null) return;
  quizUserAnswers[quizIndex] = selectedIndex;

  if (selectedIndex === activeQuestions[quizIndex].correctIndex) {
    quizScore += 1;
  }

  renderQuizQuestion();

  const allAnswered = quizUserAnswers.every(function (a) {
    return a !== null;
  });
  if (allAnswered && !quizAttemptRecorded) {
    completeQuizAttempt();
  }
}

function completeQuizAttempt() {
  quizAttemptRecorded = true;
  const total = activeQuestions.length;
  const pct = Math.round((quizScore / total) * 100);

  if (quizProgressEl) quizProgressEl.textContent = "Quiz Completed";
  if (quizScoreEl) quizScoreEl.textContent = "Score: " + quizScore + " / " + total;
  if (quizFinishBtn) quizFinishBtn.hidden = true;
  if (quizRestartBtn) quizRestartBtn.hidden = false;

  appState.quizHistory.unshift({
    level: capitalizeWord(currentQuizLevel),
    score: quizScore,
    total: total,
    percentage: pct,
    time: formatCurrentTime()
  });
  if (appState.quizHistory.length > 15) {
    appState.quizHistory = appState.quizHistory.slice(0, 15);
  }

  const prevBest = appState.bestScores[currentQuizLevel];
  if (prevBest === null || pct > prevBest) {
    appState.bestScores[currentQuizLevel] = pct;
  }

  logActivity("Completed " + capitalizeWord(currentQuizLevel) + " Quiz (" + quizScore + "/" + total + " — " + pct + "%)");
  const newlyUnlocked = evaluateBadges();
  saveAppState();
  refreshDashboardAndProgress();

  if (quizSummaryEl) {
    quizSummaryEl.hidden = false;
    quizSummaryEl.innerHTML = "";

    const h4 = document.createElement("h4");
    h4.textContent = "Final Score: " + quizScore + " / " + total + " (" + pct + "%)";
    quizSummaryEl.appendChild(h4);

    const analysis = document.createElement("p");
    analysis.textContent = getQuizPerformanceMessage(pct);
    quizSummaryEl.appendChild(analysis);

    if (newlyUnlocked.length > 0) {
      const badgeNote = document.createElement("p");
      badgeNote.textContent = "Unlocked Badge(s): " + newlyUnlocked.join(", ");
      quizSummaryEl.appendChild(badgeNote);
    }
  }
}

if (quizPrevBtn) {
  quizPrevBtn.addEventListener("click", function () {
    if (quizIndex > 0) {
      quizIndex -= 1;
      renderQuizQuestion();
    }
  });
}

if (quizNextBtn) {
  quizNextBtn.addEventListener("click", function () {
    if (quizIndex < activeQuestions.length - 1) {
      quizIndex += 1;
      renderQuizQuestion();
    }
  });
}

if (quizFinishBtn) {
  quizFinishBtn.addEventListener("click", function () {
    if (!quizAttemptRecorded) {
      completeQuizAttempt();
    }
  });
}

if (quizRestartBtn) {
  quizRestartBtn.addEventListener("click", function () {
    startQuiz(currentQuizLevel);
  });
}

quizLevelBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    const level = btn.getAttribute("data-quiz-level") || "beginner";
    startQuiz(level);
  });
});

// =========================================================
// 10. Badges, Dashboard Charts & My Progress Persistence
// =========================================================
const BADGE_DEFINITIONS = [
  { id: "first-threat", title: "Threat Spotter", description: "Mark at least 1 cyber threat module as studied." },
  { id: "all-threats", title: "Threat Analyst", description: "Study all 8 cyber threat modules." },
  { id: "tip-collector", title: "Safety Strategist", description: "Explore at least 3 detailed security tips." },
  { id: "toolkit-explorer", title: "Toolkit Explorer", description: "Try at least 2 interactive tools in the Security Toolkit or Glossary." },
  { id: "quiz-starter", title: "Quiz Challenger", description: "Complete your first leveled CyberSafe quiz." },
  { id: "quiz-champion", title: "CyberSafe Champion", description: "Score 80% or higher on any quiz level." }
];

function evaluateBadges() {
  const conditions = {
    "first-threat": appState.studiedThreats.length >= 1,
    "all-threats": appState.studiedThreats.length >= threatsData.length,
    "tip-collector": appState.reviewedTips.length >= 3,
    "toolkit-explorer": appState.toolsUsed.length >= 2,
    "quiz-starter": appState.quizHistory.length >= 1,
    "quiz-champion":
      (appState.bestScores.beginner || 0) >= 80 ||
      (appState.bestScores.intermediate || 0) >= 80 ||
      (appState.bestScores.advanced || 0) >= 80
  };

  const newlyUnlocked = [];
  BADGE_DEFINITIONS.forEach(function (badge) {
    if (conditions[badge.id] && !appState.badges.includes(badge.id)) {
      appState.badges.push(badge.id);
      newlyUnlocked.push(badge.title);
    }
  });
  return newlyUnlocked;
}

function renderActivityList(listEl) {
  if (!listEl) return;
  listEl.innerHTML = "";

  if (appState.activities.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "activity-item";
    const span = document.createElement("span");
    span.className = "empty-state";
    span.textContent = "No activity recorded yet. Study a threat, run a tool, or take a quiz to track progress.";
    emptyLi.appendChild(span);
    listEl.appendChild(emptyLi);
    return;
  }

  appState.activities.slice(0, 6).forEach(function (item) {
    const li = document.createElement("li");
    li.className = "activity-item";

    const textSpan = document.createElement("span");
    textSpan.textContent = item.text;

    const timeSpan = document.createElement("span");
    timeSpan.className = "activity-time";
    timeSpan.textContent = item.time;

    li.appendChild(textSpan);
    li.appendChild(timeSpan);
    listEl.appendChild(li);
  });
}

function setProgressBar(barEl, labelEl, pct, labelText) {
  if (barEl) barEl.style.width = Math.max(0, Math.min(100, pct)) + "%";
  if (labelEl) labelEl.textContent = labelText;
}

let dailyTipOffset = 0;

function updateDailyTipCard() {
  const dailyTipTextEl = document.getElementById("daily-tip-text");
  const dailyTipDateEl = document.getElementById("daily-tip-date");
  if (!dailyTipTextEl) return;

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - startOfYear) / 86400000);
  const idx = (dayOfYear + dailyTipOffset) % safetyTips.length;

  dailyTipTextEl.textContent = safetyTips[idx];
  if (dailyTipDateEl) {
    dailyTipDateEl.textContent = dailyTipOffset === 0 ? "Today's Tip" : "Bonus Tip";
  }
}

const dashboardNextTipBtn = document.getElementById("dashboard-next-tip-btn");
if (dashboardNextTipBtn) {
  dashboardNextTipBtn.addEventListener("click", function () {
    dailyTipOffset += 1;
    updateDailyTipCard();
  });
}

function refreshDashboardAndProgress() {
  const totalTopics = threatsData.length + tipCards.length + glossaryData.length;
  const threatsDone = appState.studiedThreats.length;
  const tipsDone = appState.reviewedTips.length;
  const toolsDone = appState.toolsUsed.length;
  const completedLevels = ["beginner", "intermediate", "advanced"].filter(function (lvl) {
    return appState.bestScores[lvl] !== null;
  }).length;

  const overallUnits = threatsData.length + tipCards.length + 4 + 3;
  const completedUnits = threatsDone + tipsDone + toolsDone + completedLevels;
  const overallPct = Math.round((completedUnits / overallUnits) * 100);

  const bestOverall = Math.max(
    appState.bestScores.beginner || 0,
    appState.bestScores.intermediate || 0,
    appState.bestScores.advanced || 0
  );

  // Dashboard Header & KPI Cards
  const dashName = document.getElementById("dashboard-user-name");
  if (dashName) dashName.textContent = appState.displayName;

  const statTotalTopics = document.getElementById("stat-total-topics");
  const statTopicsDetail = document.getElementById("stat-topics-detail");
  const statToolsUsed = document.getElementById("stat-tools-used");
  const statQuizzesDone = document.getElementById("stat-quizzes-done");
  const statQuizBest = document.getElementById("stat-quiz-best");
  const statLearningProgress = document.getElementById("stat-learning-progress");
  const statProgressBar = document.getElementById("stat-progress-bar");

  if (statTotalTopics) statTotalTopics.textContent = String(totalTopics);
  if (statTopicsDetail) {
    statTopicsDetail.textContent =
      threatsData.length + " Threats • " + tipCards.length + " Tips • " + glossaryData.length + " Terms";
  }
  if (statToolsUsed) statToolsUsed.textContent = toolsDone + " / 4 explored locally";
  if (statQuizzesDone) statQuizzesDone.textContent = String(appState.quizHistory.length);
  if (statQuizBest) {
    statQuizBest.textContent = appState.quizHistory.length > 0
      ? "Best score: " + bestOverall + "%"
      : "Best score: Not attempted yet";
  }
  if (statLearningProgress) statLearningProgress.textContent = overallPct + "%";
  if (statProgressBar) statProgressBar.style.width = overallPct + "%";

  // SVG Donut Chart (radius 48 -> circumference ~ 301.59)
  const donutRing = document.getElementById("dashboard-donut-ring");
  const donutVal = document.getElementById("dashboard-donut-value");
  const circumference = 301.59;
  if (donutRing) {
    donutRing.style.strokeDashoffset = String(circumference - (overallPct / 100) * circumference);
  }
  if (donutVal) donutVal.textContent = overallPct + "%";

  // Dashboard Bar Charts
  setProgressBar(
    document.getElementById("chart-threats-bar"),
    document.getElementById("chart-threats-label"),
    (threatsDone / threatsData.length) * 100,
    threatsDone + " / " + threatsData.length
  );
  setProgressBar(
    document.getElementById("chart-tips-bar"),
    document.getElementById("chart-tips-label"),
    (tipsDone / tipCards.length) * 100,
    tipsDone + " / " + tipCards.length
  );
  setProgressBar(
    document.getElementById("chart-beg-bar"),
    document.getElementById("chart-beg-label"),
    appState.bestScores.beginner || 0,
    (appState.bestScores.beginner || 0) + "%"
  );
  setProgressBar(
    document.getElementById("chart-int-bar"),
    document.getElementById("chart-int-label"),
    appState.bestScores.intermediate || 0,
    (appState.bestScores.intermediate || 0) + "%"
  );
  setProgressBar(
    document.getElementById("chart-adv-bar"),
    document.getElementById("chart-adv-label"),
    appState.bestScores.advanced || 0,
    (appState.bestScores.advanced || 0) + "%"
  );

  // My Progress Section Meters
  setProgressBar(
    document.getElementById("prog-threats-bar"),
    document.getElementById("prog-threats-text"),
    (threatsDone / threatsData.length) * 100,
    threatsDone + " / " + threatsData.length
  );
  setProgressBar(
    document.getElementById("prog-tips-bar"),
    document.getElementById("prog-tips-text"),
    (tipsDone / tipCards.length) * 100,
    tipsDone + " / " + tipCards.length
  );
  setProgressBar(
    document.getElementById("prog-tools-bar"),
    document.getElementById("prog-tools-text"),
    (toolsDone / 4) * 100,
    toolsDone + " / 4"
  );
  setProgressBar(
    document.getElementById("prog-quiz-bar"),
    document.getElementById("prog-quiz-text"),
    (completedLevels / 3) * 100,
    completedLevels + " / 3"
  );

  // Render Badges
  const badgesGridEl = document.getElementById("badges-grid");
  const badgesCountEl = document.getElementById("badges-count");
  if (badgesCountEl) {
    badgesCountEl.textContent = appState.badges.length + " / " + BADGE_DEFINITIONS.length + " Unlocked";
  }
  if (badgesGridEl) {
    badgesGridEl.innerHTML = "";
    BADGE_DEFINITIONS.forEach(function (badge) {
      const unlocked = appState.badges.includes(badge.id);
      const card = document.createElement("div");
      card.className = "badge-card" + (unlocked ? " unlocked" : "");

      const status = document.createElement("span");
      status.className = "badge-status";
      status.textContent = unlocked ? "Unlocked" : "Locked";

      const title = document.createElement("h4");
      title.textContent = badge.title;

      const desc = document.createElement("p");
      desc.textContent = badge.description;

      card.appendChild(status);
      card.appendChild(title);
      card.appendChild(desc);
      badgesGridEl.appendChild(card);
    });
  }

  // Render Quiz History
  const historyListEl = document.getElementById("quiz-history-list");
  const historyCountEl = document.getElementById("history-count");
  if (historyCountEl) {
    historyCountEl.textContent = appState.quizHistory.length + " Attempts";
  }
  if (historyListEl) {
    historyListEl.innerHTML = "";
    if (appState.quizHistory.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "history-item";
      const span = document.createElement("span");
      span.className = "empty-state";
      span.textContent = "No quizzes completed yet. Choose a level above to begin.";
      emptyLi.appendChild(span);
      historyListEl.appendChild(emptyLi);
    } else {
      appState.quizHistory.slice(0, 6).forEach(function (attempt) {
        const li = document.createElement("li");
        li.className = "history-item";

        const labelSpan = document.createElement("span");
        labelSpan.textContent = attempt.level + " Level — " + attempt.score + " / " + attempt.total + " (" + attempt.percentage + "%)";

        const timeSpan = document.createElement("span");
        timeSpan.className = "activity-time";
        timeSpan.textContent = attempt.time;

        li.appendChild(labelSpan);
        li.appendChild(timeSpan);
        historyListEl.appendChild(li);
      });
    }
  }

  // Render Activity Logs
  renderActivityList(document.getElementById("dashboard-activity-list"));
  renderActivityList(document.getElementById("profile-activity-list"));
}

// Profile Display Name Form & Reset Controls
const profileForm = document.getElementById("profile-form");
const profileNameInput = document.getElementById("profile-name-input");
const profileStatusEl = document.getElementById("profile-status");

if (profileNameInput) {
  profileNameInput.value = appState.displayName;
}

if (profileForm && profileNameInput && profileStatusEl) {
  profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const cleaned = profileNameInput.value.trim();

    if (!cleaned || cleaned.length < 2) {
      profileStatusEl.textContent = "Please enter a display name with at least 2 characters.";
      profileStatusEl.className = "form-status error";
      return;
    }

    appState.displayName = cleaned.slice(0, 30);
    logActivity("Updated demo display name to " + appState.displayName);
    saveAppState();
    refreshDashboardAndProgress();

    profileStatusEl.textContent = "Display name saved locally as " + appState.displayName + ".";
    profileStatusEl.className = "form-status success";
  });
}

const resetProgressBtn = document.getElementById("reset-progress-btn");
const resetConfirmGroup = document.getElementById("reset-confirm-group");
const confirmResetBtn = document.getElementById("confirm-reset-btn");
const cancelResetBtn = document.getElementById("cancel-reset-btn");

if (resetProgressBtn && resetConfirmGroup) {
  resetProgressBtn.addEventListener("click", function () {
    resetConfirmGroup.hidden = false;
  });
}

if (cancelResetBtn && resetConfirmGroup) {
  cancelResetBtn.addEventListener("click", function () {
    resetConfirmGroup.hidden = true;
  });
}

if (confirmResetBtn && resetConfirmGroup) {
  confirmResetBtn.addEventListener("click", function () {
    appState = createDefaultState();
    saveAppState();
    resetConfirmGroup.hidden = true;
    if (profileNameInput) profileNameInput.value = appState.displayName;
    if (profileStatusEl) {
      profileStatusEl.textContent = "All local demo progress has been reset.";
      profileStatusEl.className = "form-status success";
    }
    renderThreats();
    refreshDashboardAndProgress();
    startQuiz(currentQuizLevel);
  });
}

// =========================================================
// 11. Contact & Feedback Form Validation + Reset
// =========================================================
const contactForm = document.getElementById("contact-form");
const contactStatus = document.getElementById("contact-status");
const contactResetBtn = document.getElementById("contact-reset-btn");

if (contactForm && contactStatus) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      contactStatus.textContent = "Please fill in your name, email address, and message.";
      contactStatus.className = "form-status error";
      return;
    }

    if (!emailPattern.test(email)) {
      contactStatus.textContent = "Please enter a valid email address.";
      contactStatus.className = "form-status error";
      return;
    }

    if (message.length < 5) {
      contactStatus.textContent = "Please enter a message with at least 5 characters.";
      contactStatus.className = "form-status error";
      return;
    }

    contactStatus.textContent =
      "Thank you, " + name + "! Input validated locally (static demo only — no backend server configured).";
    contactStatus.className = "form-status success";
    logActivity("Validated a feedback message in Contact section");
    refreshDashboardAndProgress();
    contactForm.reset();
  });
}

if (contactResetBtn && contactForm && contactStatus) {
  contactResetBtn.addEventListener("click", function () {
    contactForm.reset();
    contactStatus.textContent = "";
    contactStatus.className = "form-status";
  });
}

// =========================================================
// 12. Initial Render & Boot
// =========================================================
updateDailyTipCard();
renderThreats();
renderGlossary();
startQuiz("beginner");
evaluateBadges();
refreshDashboardAndProgress();
