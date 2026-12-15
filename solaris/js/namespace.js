/**
 * SOLARIS — global namespace.
 * MUST be the first script loaded. Every module attaches to `window.SOLARIS`.
 * This pattern is required because we run from file:// (no ES6 modules).
 */
window.SOLARIS = {
  version: '0.1.0',
  data: {},
  utils: {},
  components: {},
  views: {},
  features: {},
};