import {
  isRequired,
  validateConfirmPassword,
  validateEmail,
  validateLoginForm,
  validateName,
  validatePassword,
  validateRegisterForm,
} from '../src/utils/validation';

describe('validation utilities', () => {
  test('isRequired checks non-empty trimmed strings', () => {
    expect(isRequired('hello')).toBe(true);
    expect(isRequired('   ')).toBe(false);
    expect(isRequired('')).toBe(false);
  });

  test('validateName requires at least 2 characters', () => {
    expect(validateName('')).toBe('Full name is required.');
    expect(validateName('A')).toBe('Please enter at least 2 characters.');
    expect(validateName('Sam')).toBe('');
  });

  test('validateEmail enforces valid email format', () => {
    expect(validateEmail('')).toBe('Email address is required.');
    expect(validateEmail('not-an-email')).toBe('Please enter a valid email address.');
    expect(validateEmail('user@example.com')).toBe('');
  });

  test('validatePassword enforces minimum 6 characters', () => {
    expect(validatePassword('')).toBe('Password is required.');
    expect(validatePassword('12345')).toBe('Password must be at least 6 characters.');
    expect(validatePassword('123456')).toBe('');
  });

  test('validateConfirmPassword checks matching passwords', () => {
    expect(validateConfirmPassword('abcdef', '')).toBe('Please confirm your password.');
    expect(validateConfirmPassword('abcdef', 'abcdeg')).toBe('Passwords do not match.');
    expect(validateConfirmPassword('abcdef', 'abcdef')).toBe('');
  });

  test('validateLoginForm returns overall validity and field errors', () => {
    expect(validateLoginForm({ email: 'bad', password: '123' }).isValid).toBe(false);
    expect(validateLoginForm({ email: 'alex@example.com', password: 'secret' })).toEqual({
      isValid: true,
      errors: { email: '', password: '' },
    });
  });

  test('validateRegisterForm validates all four fields together', () => {
    const invalid = validateRegisterForm({
      fullName: '',
      email: 'bad',
      password: '123',
      confirmPassword: '456',
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.fullName).toBeTruthy();
    expect(invalid.errors.email).toBeTruthy();
    expect(invalid.errors.password).toBeTruthy();
    expect(invalid.errors.confirmPassword).toBeTruthy();

    const valid = validateRegisterForm({
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(valid.isValid).toBe(true);
  });
});
