/**
 * plugins/vuetify.js
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Composables
import { createVuetify } from 'vuetify'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    themes: {
      light: {
        colors: {
          primary: '#657637',
          canopy: '#B9CA86',
          'on-canopy': '#273819',
          secondary: '#5CBBF6',
          themeBlackColor: '#202E24',
          themeDarkGreenColor: '#657637',
          themeLightgreenColor: '#E9EFDD',
          'on-themeLightgreenColor': '#202E24',
          'on-themeDarkGreenColor': '#FFFFFF',
          themeGreyColor: '#8C8C88',
          themeWhiteColor: '#F2F2F2',
        },
      },
    },
  },
})
