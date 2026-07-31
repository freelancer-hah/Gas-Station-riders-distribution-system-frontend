export const validators = {
  required: (value) => !value ? 'This field is required' : undefined,
  minLength: (min) => (value) => 
    value && value.length < min ? `Minimum ${min} characters required` : undefined,
  maxLength: (max) => (value) =>
    value && value.length > max ? `Maximum ${max} characters allowed` : undefined,
  email: (value) => {
    if (!value) return undefined;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return !emailRegex.test(value) ? 'Invalid email address' : undefined;
  },
  phone: (value) => {
    if (!value) return undefined;
    const phoneRegex = /^[0-9+\-\s()]{7,15}$/;
    return !phoneRegex.test(value) ? 'Invalid phone number' : undefined;
  },
  number: (value) => {
    if (!value) return undefined;
    return isNaN(value) ? 'Must be a number' : undefined;
  },
  positive: (value) => {
    if (!value) return undefined;
    return Number(value) <= 0 ? 'Must be greater than 0' : undefined;
  },
};