/**
 * Registration Wizard — Master Application State & Logic
 * Architecture: Lifted State Pattern (Single Source of Truth)
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. MASTER PARENT STATE (State Lifting Architecture)
  // ==========================================================================
  const wizardState = {
    currentStep: 1,
    formData: {
      firstName: '',
      lastName: '',
      dob: '',
      email: '',
      password: '',
      confirmPassword: '',
      termsAccepted: false
    },
    validation: {
      step1Valid: false,
      step2Valid: false,
      step3Valid: false
    }
  };

  // ==========================================================================
  // 2. REGEX VALIDATION SCHEMAS & RULES
  // ==========================================================================
  const rules = {
    // Letters, spaces, hyphens only
    firstName: (val) => val.trim().length >= 2 && /^[A-Za-z\s-]+$/.test(val),
    lastName: (val) => val.trim().length >= 2 && /^[A-Za-z\s-]+$/.test(val),
    
    // Must be at least 18 years old
    dob: (val) => {
      if (!val) return false;
      const dobDate = new Date(val);
      const today = new Date();
      let age = today.getFullYear() - dobDate.getFullYear();
      const monthDiff = today.getMonth() - dobDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
        age--;
      }
      return age >= 18;
    },

    // Dynamic Email Regex pattern matching standard email formats
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),

    // Minimum 8 characters requirement
    password: (val) => val.length >= 8,

    // Confirm password strict match rule
    confirmPassword: (val) => val.length >= 8 && val === wizardState.formData.password
  };

  const errorMessages = {
    firstName: 'First name must contain at least 2 letters.',
    lastName: 'Last name must contain at least 2 letters.',
    dob: 'You must be at least 18 years old to register.',
    email: 'Please enter a valid email address (e.g., name@domain.com).',
    password: 'Password must be at least 8 characters long.',
    confirmPassword: 'Passwords do not match.'
  };

  // ==========================================================================
  // 3. DOM ELEMENT REFERENCES
  // ==========================================================================
  const elements = {
    // Steps
    step1: document.getElementById('step1'),
    step2: document.getElementById('step2'),
    step3: document.getElementById('step3'),
    successState: document.getElementById('successState'),
    
    // Progress Indicators
    progressBarFill: document.getElementById('progressBarFill'),
    stepIndicators: [
      document.getElementById('stepIndicator1'),
      document.getElementById('stepIndicator2'),
      document.getElementById('stepIndicator3')
    ],
    stepLines: [
      document.getElementById('stepLine1'),
      document.getElementById('stepLine2')
    ],

    // Buttons
    backBtn: document.getElementById('backBtn'),
    nextBtn: document.getElementById('nextBtn'),
    submitBtn: document.getElementById('submitBtn'),
    formNavigation: document.getElementById('formNavigation'),
    
    // Inputs
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    dob: document.getElementById('dob'),
    email: document.getElementById('email'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirmPassword'),
    termsCheck: document.getElementById('termsCheck'),

    // Toggles
    togglePasswordBtn: document.getElementById('togglePasswordBtn'),
    passwordEyeIcon: document.getElementById('passwordEyeIcon'),
    toggleConfirmPasswordBtn: document.getElementById('toggleConfirmPasswordBtn'),
    confirmPasswordEyeIcon: document.getElementById('confirmPasswordEyeIcon'),

    // Checklist Elements
    chkMinLength: document.getElementById('chkMinLength'),
    chkMatch: document.getElementById('chkMatch'),

    // Review Summary Display
    reviewFirstName: document.getElementById('reviewFirstName'),
    reviewLastName: document.getElementById('reviewLastName'),
    reviewDob: document.getElementById('reviewDob'),
    reviewEmail: document.getElementById('reviewEmail'),
    reviewPassword: document.getElementById('reviewPassword'),
    editStep1Btn: document.getElementById('editStep1Btn'),
    editStep2Btn: document.getElementById('editStep2Btn'),

    // JSON & Theme Controls
    jsonDisplay: document.getElementById('jsonDisplay'),
    copyJsonBtn: document.getElementById('copyJsonBtn'),
    resetWizardBtn: document.getElementById('resetWizardBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIcon: document.getElementById('themeIcon'),
    wizardForm: document.getElementById('wizardForm')
  };

  // ==========================================================================
  // 4. REAL-TIME VALIDATION & STATE MUTATION FUNCTIONS
  // ==========================================================================

  /**
   * Validates a single input field on the fly on input/change events
   */
  function validateField(fieldName) {
    const inputEl = elements[fieldName];
    const value = inputEl.value;
    const errorEl = document.getElementById(`${fieldName}Error`);
    
    // Mutate master state (State Lifting)
    wizardState.formData[fieldName] = value;

    // Run field validator
    const isValid = rules[fieldName](value);

    // Update UI elements
    if (value.length === 0) {
      inputEl.classList.remove('valid', 'invalid');
      if (errorEl) errorEl.textContent = '';
    } else if (isValid) {
      inputEl.classList.remove('invalid');
      inputEl.classList.add('valid');
      if (errorEl) errorEl.textContent = '';
    } else {
      inputEl.classList.remove('valid');
      inputEl.classList.add('invalid');
      if (errorEl) errorEl.textContent = errorMessages[fieldName];
    }

    // Special checks for password step
    if (fieldName === 'password' || fieldName === 'confirmPassword') {
      updatePasswordChecklist();
      // Re-evaluate confirm password if main password changed
      if (fieldName === 'password' && elements.confirmPassword.value.length > 0) {
        validateField('confirmPassword');
      }
    }

    // Re-evaluate Step level validity
    evaluateStepValidity();
  }

  /**
   * Updates visual password checklist indicators
   */
  function updatePasswordChecklist() {
    const pass = wizardState.formData.password;
    const confirmPass = wizardState.formData.confirmPassword;

    // Check min length
    if (pass.length >= 8) {
      elements.chkMinLength.classList.add('passed');
      elements.chkMinLength.querySelector('i').className = 'fa-solid fa-circle-check';
    } else {
      elements.chkMinLength.classList.remove('passed');
      elements.chkMinLength.querySelector('i').className = 'fa-solid fa-circle-xmark';
    }

    // Check password match
    if (confirmPass.length >= 8 && pass === confirmPass) {
      elements.chkMatch.classList.add('passed');
      elements.chkMatch.querySelector('i').className = 'fa-solid fa-circle-check';
    } else {
      elements.chkMatch.classList.remove('passed');
      elements.chkMatch.querySelector('i').className = 'fa-solid fa-circle-xmark';
    }
  }

  /**
   * Evaluates if all fields in current step pass validation to conditionally enable "Next"
   */
  function evaluateStepValidity() {
    const data = wizardState.formData;

    // Step 1 Validation
    wizardState.validation.step1Valid = 
      rules.firstName(data.firstName) && 
      rules.lastName(data.lastName) && 
      rules.dob(data.dob);

    // Step 2 Validation
    wizardState.validation.step2Valid = 
      rules.email(data.email) && 
      rules.password(data.password) && 
      rules.confirmPassword(data.confirmPassword);

    // Step 3 Validation
    wizardState.validation.step3Valid = data.termsAccepted;

    // Enable / Disable buttons based on step active state
    if (wizardState.currentStep === 1) {
      elements.nextBtn.disabled = !wizardState.validation.step1Valid;
    } else if (wizardState.currentStep === 2) {
      elements.nextBtn.disabled = !wizardState.validation.step2Valid;
    } else if (wizardState.currentStep === 3) {
      elements.submitBtn.disabled = !wizardState.validation.step3Valid;
    }
  }

  // ==========================================================================
  // 5. VIEW NAVIGATION & RENDER LOGIC
  // ==========================================================================

  function renderStep(stepNumber) {
    wizardState.currentStep = stepNumber;

    // Toggle active view
    elements.step1.classList.toggle('active', stepNumber === 1);
    elements.step2.classList.toggle('active', stepNumber === 2);
    elements.step3.classList.toggle('active', stepNumber === 3);
    elements.successState.classList.toggle('active', stepNumber === 4);

    // Manage Navigation Controls
    if (stepNumber === 4) {
      elements.formNavigation.style.display = 'none';
    } else {
      elements.formNavigation.style.display = 'flex';
      elements.backBtn.style.display = stepNumber === 1 ? 'none' : 'inline-flex';
      elements.nextBtn.style.display = stepNumber === 3 ? 'none' : 'inline-flex';
      elements.submitBtn.style.display = stepNumber === 3 ? 'inline-flex' : 'none';
    }

    // Update Progress Bar Percentage
    const progressPercentages = { 1: 33.33, 2: 66.66, 3: 100, 4: 100 };
    elements.progressBarFill.style.width = `${progressPercentages[stepNumber]}%`;

    // Update Stepper Nav Icons
    elements.stepIndicators.forEach((indicator, idx) => {
      const stepIdx = idx + 1;
      indicator.classList.toggle('active', stepIdx === stepNumber);
      indicator.classList.toggle('completed', stepIdx < stepNumber);
    });

    elements.stepLines.forEach((line, idx) => {
      line.classList.toggle('completed', idx + 1 < stepNumber);
    });

    // Populate Review Screen if Step 3
    if (stepNumber === 3) {
      populateReviewData();
    }

    evaluateStepValidity();
  }

  function populateReviewData() {
    elements.reviewFirstName.textContent = wizardState.formData.firstName || '-';
    elements.reviewLastName.textContent = wizardState.formData.lastName || '-';
    elements.reviewDob.textContent = wizardState.formData.dob || '-';
    elements.reviewEmail.textContent = wizardState.formData.email || '-';
    elements.reviewPassword.textContent = '•'.repeat(wizardState.formData.password.length);
  }

  // ==========================================================================
  // 6. EVENT LISTENERS & ATTACHMENTS
  // ==========================================================================

  // Input Event Listeners
  ['firstName', 'lastName', 'dob', 'email', 'password', 'confirmPassword'].forEach(field => {
    const el = elements[field];
    el.addEventListener('input', () => validateField(field));
    el.addEventListener('blur', () => validateField(field));
  });

  // Terms Checkbox Listener
  elements.termsCheck.addEventListener('change', (e) => {
    wizardState.formData.termsAccepted = e.target.checked;
    evaluateStepValidity();
  });

  // Navigation Button Triggers
  elements.nextBtn.addEventListener('click', (e) => {
    e.preventDefault(); // Prevent accidental form submit
    if (wizardState.currentStep < 3) {
      renderStep(wizardState.currentStep + 1);
    }
  });

  elements.backBtn.addEventListener('click', (e) => {
    e.preventDefault(); // Retains parent state on back navigation
    if (wizardState.currentStep > 1) {
      renderStep(wizardState.currentStep - 1);
    }
  });

  // Edit Step Shortcut Buttons from Summary Card
  elements.editStep1Btn.addEventListener('click', () => renderStep(1));
  elements.editStep2Btn.addEventListener('click', () => renderStep(2));

  // Eyeball Password Toggles
  elements.togglePasswordBtn.addEventListener('click', () => {
    const isPassword = elements.password.type === 'password';
    elements.password.type = isPassword ? 'text' : 'password';
    elements.passwordEyeIcon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
  });

  elements.toggleConfirmPasswordBtn.addEventListener('click', () => {
    const isPassword = elements.confirmPassword.type === 'password';
    elements.confirmPassword.type = isPassword ? 'text' : 'password';
    elements.confirmPasswordEyeIcon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
  });

  // Form Final Submission Handling
  elements.wizardForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Strict requirement: avoid hard refresh

    if (!wizardState.validation.step3Valid) return;

    // Final payload construction
    const finalPayload = {
      user: {
        firstName: wizardState.formData.firstName,
        lastName: wizardState.formData.lastName,
        dateOfBirth: wizardState.formData.dob
      },
      account: {
        email: wizardState.formData.email,
        passwordHash: "[ENCRYPTED_SHA256]"
      },
      metadata: {
        termsAccepted: wizardState.formData.termsAccepted,
        submittedAt: new Date().toISOString()
      }
    };

    // Phase 1 Mandatory Requirement: Console log payload
    console.log("%c Registration Payload Successfully Submitted:", "color: #10b981; font-weight: bold; font-size: 14px;");
    console.log(finalPayload);

    // Display formatted JSON in UI
    elements.jsonDisplay.textContent = JSON.stringify(finalPayload, null, 2);

    // Render Success View
    renderStep(4);
  });

  // Copy JSON Helper
  elements.copyJsonBtn.addEventListener('click', () => {
    const text = elements.jsonDisplay.textContent;
    navigator.clipboard.writeText(text).then(() => {
      elements.copyJsonBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
      setTimeout(() => {
        elements.copyJsonBtn.innerHTML = '<i class="fa-solid fa-copy"></i> Copy JSON';
      }, 2000);
    });
  });

  // Reset Wizard Helper
  elements.resetWizardBtn.addEventListener('click', () => {
    wizardState.formData = {
      firstName: '',
      lastName: '',
      dob: '',
      email: '',
      password: '',
      confirmPassword: '',
      termsAccepted: false
    };

    // Reset inputs
    elements.wizardForm.reset();
    ['firstName', 'lastName', 'dob', 'email', 'password', 'confirmPassword'].forEach(field => {
      elements[field].classList.remove('valid', 'invalid');
    });

    renderStep(1);
  });

  // Theme Toggle (Light / Dark)
  elements.themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.body.setAttribute('data-theme', newTheme);
    elements.themeIcon.className = newTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });

  // Initialize App
  renderStep(1);
});