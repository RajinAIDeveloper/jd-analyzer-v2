/**
 * Utility functions for reading environment configuration
 */

/**
 * Get all configured Gemini API keys from environment variables
 * Supports both multiple key setup (NEXT_PUBLIC_GEMINI_API_KEY_1, _2, etc.)
 * and legacy single key setup (NEXT_PUBLIC_GEMINI_API_KEY)
 */
export function getGeminiApiKeys(): string[] {
  const keys: string[] = []
  
  // Try to load multiple keys first (preferred approach)  
  for (let i = 1; i <= 15; i++) { // Support up to 15 keys
    const key = process.env[`NEXT_PUBLIC_GEMINI_API_KEY_${i}`]
    if (key && key.trim()) {
      keys.push(key.trim())
    }
  }
  
  // If no multiple keys found, fall back to legacy single key
  if (keys.length === 0) {
    const legacyKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY
    if (legacyKey && legacyKey.trim()) {
      keys.push(legacyKey.trim())
    }
  }
  
  // Validate that we have at least one key
  if (keys.length === 0) {
    throw new Error(
      'No Gemini API keys found. Please set NEXT_PUBLIC_GEMINI_API_KEY_1, ' +
      'NEXT_PUBLIC_GEMINI_API_KEY_2, etc. or NEXT_PUBLIC_GEMINI_API_KEY in your environment variables.'
    )
  }
  
  // Filter out any invalid keys (too short, obviously fake, etc.)
  const validKeys = keys.filter(key => {
    const trimmed = key.trim()
    return trimmed.length > 20 && // API keys should be longer than 20 chars
           trimmed.startsWith('AIza') && // Google API keys start with this
           !trimmed.includes('your_') && // Not placeholder text
           !trimmed.includes('api_key_here') // Not placeholder text
  })
  
  if (validKeys.length === 0) {
    throw new Error(
      'No valid Gemini API keys found. Please check your API key format. ' +
      'Valid keys should start with "AIza" and be longer than 20 characters.'
    )
  }
  
  console.log(`Loaded ${validKeys.length} valid Gemini API key(s)`)
  return validKeys
}

/**
 * Get other application configuration from environment
 */
export function getAppConfig() {
  return {
    appName: process.env.NEXT_PUBLIC_APP_NAME || 'JD Analyzer v2',
    appVersion: process.env.NEXT_PUBLIC_APP_VERSION || '2.0.0',
    nodeEnv: process.env.NODE_ENV || 'development',
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production',
    telemetryDisabled: process.env.NEXT_TELEMETRY_DISABLED === '1'
  }
}

/**
 * Validate environment configuration on startup
 */
export function validateEnvironmentConfig(): {
  isValid: boolean
  errors: string[]
  warnings: string[]
} {
  const errors: string[] = []
  const warnings: string[] = []
  
  try {
    const apiKeys = getGeminiApiKeys()
    
    if (apiKeys.length === 1) {
      warnings.push('Only 1 API key configured. Consider adding more keys for better rate limiting.')
    }
    
    if (apiKeys.length > 4) {
      warnings.push(`${apiKeys.length} API keys configured. Only 4 keys are typically needed for optimal performance.`)
    }
    
    // Check for duplicate keys
    const uniqueKeys = new Set(apiKeys)
    if (uniqueKeys.size !== apiKeys.length) {
      errors.push('Duplicate API keys detected. Each key should be unique.')
    }
    
  } catch (error) {
    errors.push(`API Key configuration error: ${error}`)
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}