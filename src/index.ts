import preferFunctionDeclarationsForHooks from './rules/prefer-function-declaration-for-hooks.js'
const plugin = {
  meta: {
    name: 'eslint-plugin-react-hooks-style',
    version: '1.0.0',
  },
  rules: {
    'prefer-function-declarations-for-hooks': preferFunctionDeclarationsForHooks,
  },
};

export default plugin;