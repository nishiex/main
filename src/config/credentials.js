/**
 * ROZPER DASHBOARD - HARDCODED CREDENTIALS
 *
 * Fill in your credentials below. Once filled, the dashboard will:
 *   - Auto-connect to WordPress on load (no manual form entry needed)
 *   - Auto-populate GA4 credentials (just click "Load Data" to authenticate)
 *
 * HOW TO GET THESE VALUES:
 *
 * -- Google Analytics --
 *   1. Go to https://console.cloud.google.com > APIs & Services > Credentials
 *   2. Create an OAuth 2.0 Client ID (Web application type)
 *   3. Add your dashboard URL to "Authorized JavaScript origins"
 *   4. Enable "Google Analytics Data API" in your GCP project
 *   5. Copy the Client ID below
 *   6. Get your GA4 Property ID from Analytics > Admin > Property Settings
 *
 * -- WordPress --
 *   1. Your WordPress site URL (e.g. https://www.rozper.com)
 *   2. A WordPress username with read access
 *   3. An Application Password (WP Admin > Users > Profile > Application Passwords)
 *      NOTE: Use an Application Password, NOT your login password
 */

const CREDENTIALS = {

  // -- Google Analytics (GA4) --
  googleAnalytics: {
    // OAuth 2.0 Client ID from Google Cloud Console
    // Example: '123456789-abcdefghij.apps.googleusercontent.com'
    clientId: '418188804460-5c9712hsm4ehlns1j83ulgtjg1dp6u2r.apps.googleusercontent.com',

    // GA4 Property ID (numeric only, no "properties/" prefix)
    // Example: '987654321'
    propertyId: '373031310',
  },

  // -- WordPress --
  wordpress: {
    // Example: 'https://www.rozper.com'
    siteUrl: 'https://www.rozper.com',

    // Set to true if you want to fetch drafts & private posts too
    useAuth: true,

    // WordPress username (only needed if useAuth is true)
    username: 'admin',

    // WordPress Application Password (only needed if useAuth is true)
    // Generate at: WP Admin > Users > Profile > Application Passwords
    appPassword: '1aXB MWFO Ohfx qN5n YZh1 bbRm',
  },
}

// -- Helper: check if credentials are filled --
export function hasGACredentials() {
  return !!(CREDENTIALS.googleAnalytics.clientId && CREDENTIALS.googleAnalytics.propertyId)
}

export function hasWPCredentials() {
  return !!CREDENTIALS.wordpress.siteUrl
}

export function hasWPAuth() {
  return !!(CREDENTIALS.wordpress.useAuth && CREDENTIALS.wordpress.username && CREDENTIALS.wordpress.appPassword)
}

export default CREDENTIALS
