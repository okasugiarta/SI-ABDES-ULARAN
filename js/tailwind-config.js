/* SI-ABDES Ularan — Konfigurasi Tema Tailwind CSS */
tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        slatepemda: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
        },
        pemda: {
          900: '#064e3b',
          800: '#065f46',
          700: '#047857',
          600: '#059669',
          50: '#ecfdf5',
        },
        emas: {
          600: '#d97706',
          500: '#f59e0b',
          100: '#fef3c7',
        }
      }
    }
  }
};
