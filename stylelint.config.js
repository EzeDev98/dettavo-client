// Stylelint rules that keep raw colours, pixel values and off-design values out of the styles.
export default {
  rules: {
    'color-no-hex': true,
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'],

    'unit-disallowed-list': [['px'], { ignoreMediaFeatureNames: { px: ['/.*/'] } }],

    'declaration-property-value-allowed-list': {
      '/^text-decoration(-line)?$/': ['none', 'line-through'],
      'font-weight': ['/^var\\(--font-weight\\)$/', 'inherit'],
      '/^border(-[a-z]+)*-radius$/': ['/^var\\(--radius(-sm)?\\)$/', 'var(--menu-radius)', 'var(--panel-radius)', '0', '50%', 'inherit'],
    },

    'declaration-property-value-disallowed-list': {
      '/^margin-(top|bottom|block|block-start|block-end)$/': ['/auto/'],
      '/^(min-)?height$/': ['/^100d?vh$/'],
    },
  },
  overrides: [
    {
      files: ['src/shared/components/layout/*.css', 'src/styles/base.css', 'src/app/router/AnimatedRoutes.css'],
      rules: { 'declaration-property-value-disallowed-list': null },
    },
    {
      files: ['src/styles/tokens.css'],
      rules: { 'color-no-hex': null, 'function-disallowed-list': null, 'unit-disallowed-list': null },
    },
    {
      files: ['src/styles/fonts.css'],
      rules: { 'declaration-property-value-allowed-list': null },
    },
  ],
};
