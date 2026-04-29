import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'IBM Plex Sans KR'", "'Gowun Dodum'", '-apple-system', 'sans-serif'],
      },
      colors: {
        bg: '#f7f8fa',
        panel: '#ffffff',
        'panel-2': '#f2f4f7',
        ink: '#1b1f27',
        'ink-2': '#424957',
        'ink-3': '#6b7280',
        'ink-4': '#9ca3af',
        line: '#e4e7ec',
        'line-2': '#d0d5dd',
        brand: '#2d5fd9',
        'brand-soft': '#e7efff',
        red: { DEFAULT: '#d92d20', soft: '#fee4e2' },
        yellow: { DEFAULT: '#b54708', soft: '#fef0c7' },
        green: { DEFAULT: '#067647', soft: '#dcfae6' },
        gray: { DEFAULT: '#667085', soft: '#eaecf0' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)',
        lg: '0 4px 12px rgba(16,24,40,0.08)',
        xl: '0 8px 24px rgba(16,24,40,0.12)',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        lg: '12px',
      },
    },
  },
  plugins: [],
}
export default config
