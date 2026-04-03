import { createContext, useContext } from 'react'
import CREDENTIALS, { hasGACredentials, hasWPCredentials, hasWPAuth } from '../config/credentials'

// Build the context value once from the static config file
const value = {
  // Raw credential objects
  wordpress:       CREDENTIALS.wordpress,
  googleAnalytics: CREDENTIALS.googleAnalytics,

  // Convenience shorthands
  wpSiteUrl:    CREDENTIALS.wordpress.siteUrl     || '',
  wpUsername:   CREDENTIALS.wordpress.username    || '',
  wpPassword:   CREDENTIALS.wordpress.appPassword || '',
  wpUseAuth:    CREDENTIALS.wordpress.useAuth     ?? false,

  gaClientId:   CREDENTIALS.googleAnalytics.clientId   || '',
  gaPropertyId: CREDENTIALS.googleAnalytics.propertyId || '',

  // Helper flags (functions)
  hasGACredentials,
  hasWPCredentials,
  hasWPAuth,
}

const CredentialsContext = createContext(value)

export function CredentialsProvider({ children }) {
  return (
    <CredentialsContext.Provider value={value}>
      {children}
    </CredentialsContext.Provider>
  )
}

// Hook: use this in any component instead of importing credentials.js directly
// Usage: const { wpUsername, wpPassword, wpSiteUrl } = useCredentials()
export function useCredentials() {
  return useContext(CredentialsContext)
}

export default CredentialsContext
