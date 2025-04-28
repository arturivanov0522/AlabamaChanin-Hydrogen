const IS_PRODUCTION = process.env.NODE_ENV === 'production';
module.exports = {
  purge: {
    enabled: IS_PRODUCTION,
    content: [
      'src/**/*.js',
      'src/**/*.jsx',
      'src/**/*.ts',
      'src/**/*.tsx',
      'public/**/*.html',
    ],
  },
  theme: {
    fontFamily: {
      display: ['Avenir-Light', 'sans-serif'],
      body: ['Avenir-Light', 'sans-serif'],
      primary: ['Avenir-Light', 'sans-serif'],
      secondary: ['Avenir-Medium', 'sans-serif'],
      book: ['Avenir-Book', 'sans-serif'],
      roman: ['Avenir-Roman', 'sans-serif'],
    },
    extend: {
      colors: {
        primary: '#FFFFFF',
        secondary: '#ebebeb',
        neutral: '#989898',
        text: '#000000',
        B5B9A0: '#B5B9A0',
        f7f7f7: '#f7f7f7',
      },
      fontSize: {
        xxs: '1rem',
        basic: '1.2rem',
        '0_625': '1.2rem',
        '8px': '8px',
        '1_375': '1.375rem',
      },
      letterSpacing: {
        xwide: '0.175em',
      },
      screens: {
        'lg+1': '1025px',
      },
    },
  },
  variants: {},
  plugins: ['tailwindcss', 'postcss-preset-env'],
};
