/* eslint-env node */
module.exports = {
  root: true,
  // dist se versiona para el despliegue, pero es código compilado
  ignorePatterns: ['dist/'],
  'extends': [
    'plugin:vue/vue3-essential',
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest'
  }
}
