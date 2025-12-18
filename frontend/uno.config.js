import { defineConfig, presetUno, presetIcons, presetTypography, presetWebFonts, transformerVariantGroup } from 'unocss';

export default defineConfig({
  presets: [
    presetUno({
      dark: 'class', // Usa clase .dark para dark mode (consistente con ThemeContext)
    }), 
    presetIcons({
      scale: 1.2,
      extraProperties: {
        'display': 'inline-block',
        'vertical-align': 'middle',
      },
    }),
    presetTypography({
      cssExtend: {
        // Mejorar tipografía para dark mode
        'a': {
          'color': 'var(--un-prose-links)',
          'text-decoration': 'none',
          'font-weight': '500',
        },
        'a:hover': {
          'text-decoration': 'underline',
        },
      },
    }),
    presetWebFonts({
      fonts: {
        // Fuentes principales con mejor fallback
        sans: 'Inter:300,400,500,600,700',
        serif: 'Merriweather:400,700',
        mono: 'JetBrains Mono:400,500',
      },
      provider: 'google',
    }),
  ],
  transformers: [
    transformerVariantGroup(),
  ],
  safelist: [
    'i-carbon-laptop',
    'text-primary',
    'animate-spin',
    'bg-white',
    'dark:bg-neutral-900',
    // Safelist para estados de solicitudes
    'bg-yellow-50', 'bg-blue-50', 'bg-purple-50', 'bg-orange-50', 'bg-green-50', 'bg-gray-50',
    'text-yellow-700', 'text-blue-700', 'text-purple-700', 'text-orange-700', 'text-green-700', 'text-gray-700',
  ],
  // Breakpoints personalizados (Mobile-first)
  theme: {
    breakpoints: {
      'xs': '320px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    colors: {
      primary: {
        DEFAULT: '#0052cc', // Mejorado para contraste WCAG AA
        '50': '#f0f7ff',
        '100': '#e0eefe',
        '200': '#b9ddfe',
        '300': '#7cc2fd',
        '400': '#36a3fa',
        '500': '#0c87eb',
        '600': '#0052cc',
        '700': '#0054a6',
        '800': '#004686',
        '900': '#003d71',
      },
      accent: {
        DEFAULT: '#e05d00', // Mejorado para contraste WCAG AA
        '50': '#fff6ed',
        '100': '#ffead4',
        '200': '#ffd2a9',
        '300': '#ffb773',
        '400': '#ff933c',
        '500': '#e05d00',
        '600': '#e55800',
        '700': '#cc4102',
        '800': '#a03508',
        '900': '#82310d',
      },
    },
  },
  shortcuts: {
    // Botones
    'btn-primary': 'px-4 py-2.5 rounded-lg bg-primary text-white hover:bg-primary-700 active:bg-primary-800 transition-colors font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed',
    'btn-accent': 'px-4 py-2.5 rounded-lg bg-accent text-white hover:bg-accent-600 active:bg-accent-700 transition-colors font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed',
    'btn-secondary': 'px-4 py-2.5 rounded-lg bg-neutral-200 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-colors font-medium',
    'btn-outline': 'px-4 py-2.5 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors font-medium',
    
    // Tarjetas y contenedores
    'card': 'bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4 sm:p-6 transition-shadow hover:shadow-lg',
    'card-flat': 'bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700 p-4 sm:p-6',
    'card-bordered': 'bg-white dark:bg-neutral-800 rounded-lg border-2 border-neutral-200 dark:border-neutral-700 p-4 sm:p-6 hover:border-primary dark:hover:border-primary-400 transition-colors',
    
    // Inputs y formularios
    'input-field': 'w-full px-3 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 dark:placeholder:text-neutral-400 focus:border-primary dark:focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-primary-400/20 transition-colors',
    'input-label': 'block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5',
    'input-error': 'text-sm text-red-600 dark:text-red-400 mt-1',
    
    // Layout
    'section': 'py-12 md:py-16 lg:py-20',
    'container-custom': 'container mx-auto px-4 sm:px-6 lg:px-8',
    
    // Animaciones
    'animate-on-scroll': 'transition-all duration-500 ease-out',
    'animate-fade-in': 'animate-fade-in-up duration-500',
    
    // Badges y estados
    'badge': 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
    'badge-primary': 'badge bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300',
    'badge-success': 'badge bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
    'badge-warning': 'badge bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
    'badge-error': 'badge bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
    'badge-info': 'badge bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    
    // Links
    'link': 'text-primary hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 underline-offset-2 hover:underline transition-colors',
    'link-muted': 'text-neutral-600 dark:text-neutral-400 hover:text-primary dark:hover:text-primary-400 transition-colors',
    
    // Utilidades de texto
    'text-heading': 'font-serif font-bold text-neutral-900 dark:text-white',
    'text-body': 'text-neutral-700 dark:text-neutral-300',
    'text-muted': 'text-neutral-600 dark:text-neutral-400',
  },
});