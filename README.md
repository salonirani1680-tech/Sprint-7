# The Registration Wizard — Multi-Step Onboarding Form

A responsive, enterprise-grade multi-step registration wizard built using pure HTML5, CSS3, and modern JavaScript (ES6+). This application collects user data across localized views, retains state across navigation, enforces real-time validation via regular expressions, and provides a polished UX/UI.

---

## 🚀 Features

### 1. Multi-Step Architecture (Phase 1 MVP)
- **Step 1: Personal Info** — First Name, Last Name, and Date of Birth.
- **Step 2: Account Details** — Work Email, Password, and Confirm Password.
- **Step 3: Review & Submit** — Detailed summary view of captured data with quick-edit shortcuts.
- **Success View** — Clean summary confirmation screen with real-time JSON payload display.

### 2. State Retention & Management
- **Single Source of Truth**: Centralized `wizardState` object retains all field values across view transitions.
- **Persistent Inputs**: Navigating back/forward does not clear previously typed user data.

### 3. Real-Time Client-Side Validation (Phase 2 UX)
- **Instant Regex Validation**: Fields validate on `input` and `blur` events without waiting for submission.
- **Email Validation**: Enforces standard pattern (`^[^\s@]+@[^\s@]+\.[^\s@]+$`).
- **Age Restriction**: Enforces minimum age limit of 18 years for Date of Birth.
- **Password Security**: Requires minimum 8 characters with dynamic security checklist updates.
- **Confirm Password Match**: Strict real-time cross-validation with primary password.
- **Conditional Disabling**: "Next" and "Submit" buttons remain disabled until all required step fields pass validation.

### 4. Interactive UX Polish
- **Show/Hide Password**: Dynamic eyeball toggle button switching input types (`password` ↔ `text`).
- **Dynamic Progress Bar**: Live progress indicator and stepper showing current active step (e.g., Step 2 of 3).
- **Dark / Light Mode**: Integrated theme toggle for accessibility and modern aesthetics.
- **Copy JSON Utility**: Instant clipboard button to inspect and copy final console payload.

---

## 📁 File Structure

```text
├── index.html       # HTML5 structural layout and multi-step view sections
├── styles.css       # Custom styling, CSS variables, dark/light theme, and animations
├── script.js        # Core logic, state management, validation rules, and DOM manipulation
├── README.md        # Project documentation and setup guide
└── Prompts.md       # AI collaboration and debugging log