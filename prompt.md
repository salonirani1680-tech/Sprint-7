# Prompts.md — AI Debugging & Architecture Log

> **Policy Compliance Note**: This project strictly adheres to the **"Learn, Don't Copy"** mandate. AI assistance was utilized for understanding software architectural patterns, regex patterns, and debugging syntax errors. All logic was reviewed and implemented directly into the codebase.

---

## Session 1: State Management Architecture

### Prompt
> "How do I retain user input data across different views when building a multi-step form using HTML, CSS, and vanilla JavaScript without page reloads?"

### AI Explanation Summary
- Introduced the **Lifting State Up** design pattern.
- Rather than reading raw DOM values only at submit time, initialize a central JavaScript state object (`wizardState`).
- Bind `input` event listeners to update the master state object whenever a field changes.
- When navigating back and forth between steps (hiding/showing sections), input values persist because they reference the single source of truth (`wizardState`).

---

## Session 2: Form Refresh Prevention Bug

### Prompt
> "Why does clicking my 'Next' button inside an HTML form cause the entire browser page to refresh?"

### AI Explanation Summary
- HTML `<button>` elements placed inside a `<form>` tag default to `type="submit"`.
- Clicking them triggers a native form submission, which causes a page refresh.
- **Fix**: Explicitly set `type="button"` on all navigation triggers (`Next`, `Back`, `Edit`) and call `e.preventDefault()` inside submit handlers.

---

## Session 3: Client-Side Regex Validation & Age Calculation

### Prompt
> "What is the standard regex pattern for validating work email addresses in JavaScript? Also, how can I calculate whether a user is at least 18 years old from a date picker input?"

### AI Explanation Summary
- **Email Regex**: Recommended `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` for real-time format checking.
- **Age Calculation Logic**: Subtract the birth year from the current year, then adjust for current month and day to verify if the 18th birthday has passed.

---

## Session 4: Show/Hide Password Toggle UX

### Prompt
> "How do I implement an eye icon toggle button that switches a password field between hidden characters and plain text?"

### AI Explanation Summary
- Attach a click listener to the eyeball button.
- Toggle the `type` attribute of the `<input>` element between `"password"` and `"text"`.
- Update the icon class dynamically (e.g., FontAwesome `fa-eye` vs `fa-eye-slash`) to give clear visual feedback to the user.