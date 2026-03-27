import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        colors: {
          primary: '#1890ff',
          secondary: '#722ed1',
          success: '#52c41a',
          warning: '#faad14',
          error: '#ff4d4f',
          info: '#1890ff',
          surface: '#1e1e2f',
          background: '#141422',
          'surface-variant': '#2a2a3c',
        },
      },
    },
  },
  defaults: {
    VCard: {
      rounded: 'lg',
    },
    VBtn: {
      rounded: 'lg',
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
    },
    VDataTable: {
      density: 'comfortable',
    },
  },
})

export default vuetify
