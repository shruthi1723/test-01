/**
 * Authentication & Form Validation Utilities (Prompt 6)
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isRequired(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validateRequired(value, fieldLabel = 'This field') {
  if (!isRequired(value)) {
    return `${fieldLabel} is required.`;
  }
  return '';
}

export function validateName(name) {
  if (!isRequired(name)) {
    return 'Full name is required.';
  }
  if (name.trim().length < 2) {
    return 'Please enter at least 2 characters.';
  }
  return '';
}

export function validateEmail(email) {
  if (!isRequired(email)) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(email.trim().toLowerCase())) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validatePassword(password, minLength = 6) {
  if (!isRequired(password)) {
    return 'Password is required.';
  }
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!isRequired(confirmPassword)) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return '';
}

export function validateLoginForm({ email = '', password = '' }) {
  const errors = {
    email: validateEmail(email),
    password: validatePassword(password),
  };

  const isValid = !errors.email && !errors.password;
  return { isValid, errors };
}

export function validateRegisterForm({
  fullName = '',
  email = '',
  password = '',
  confirmPassword = '',
}) {
  const errors = {
    fullName: validateName(fullName),
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword: validateConfirmPassword(password, confirmPassword),
  };

  const isValid =
    !errors.fullName &&
    !errors.email &&
    !errors.password &&
    !errors.confirmPassword;

  return { isValid, errors };
}
