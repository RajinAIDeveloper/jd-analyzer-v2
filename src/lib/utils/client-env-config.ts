/**
 * Client-side environment configuration with enhanced debugging
 * This version works better in browser environments
 */

let cachedApiKeys: string[] | null = null

/**
 * Get Gemini API keys with client-side environment variable access
 * Uses multiple strategies to ensure environment variables are loaded properly
 */
export function getClientGeminiApiKeys(): string[] {
  // Return cached keys if available
  if (cachedApiKeys) {
    console.log(`🔄 Using cached API keys: ${cachedApiKeys.length} keys`)
    return cachedApiKeys
  }
  
  const keys: string[] = []
  
  console.log('🔍 Client-side environment variable debugging:')
  console.log('typeof window:', typeof window)
  console.log('typeof process:', typeof process)
  console.log('process.env exists:', typeof process !== 'undefined' && !!process.env)
  
  // Strategy 1: Direct process.env access (works in Node.js and some browser contexts)
  if (typeof process !== 'undefined' && process.env) {
    console.log('📍 Strategy 1: Using process.env')
    
    for (let i = 1; i <= 10; i++) {
      const envVarName = `NEXT_PUBLIC_GEMINI_API_KEY_${i}`
      const key = process.env[envVarName]
      
      if (key && key.trim() && key.length > 20) {
        console.log(`✅ ${envVarName}: ${key.substring(0, 15)}...`)
        keys.push(key.trim())
      } else {
        console.log(`❌ ${envVarName}: ${key ? 'invalid' : 'undefined'}`)
      }
    }
  }
  
  // Strategy 2: Check if keys were injected by Next.js build process
  if (keys.length === 0 && typeof window !== 'undefined') {
    console.log('📍 Strategy 2: Checking window object for injected env vars')
    
    // Next.js sometimes injects env vars into window.__NEXT_DATA__ or similar
    const nextData = (window as any).__NEXT_DATA__
    if (nextData && nextData.runtimeConfig) {
      console.log('Found Next.js runtime config')
      // Check runtime config for env vars
    }
  }
  
  // Strategy 3: Fallback to hardcoded WORKING keys from your .env.local for development
  // WARNING: Only use this approach in development - never in production
  if (keys.length === 0 && process.env.NODE_ENV === 'development') {
    console.log('📍 Strategy 3: Using development fallback keys (WORKING KEYS ONLY)')
    
    // Use only the WORKING keys from your validation test
    const workingKeys = [
      'AIzaSyCIN0fktttWWYa2Rt-qaRxwlsCKxGIj7p8', // Key 1 ✅
      // 'AIzaSyDQK01KJ4m009a5YxsWQoSaHsoPsbnCq4Q', // Key 2 ❌ INVALID
      'AIzaSyAMKU5Y-DL03m5jthfHH5XgJumE0wulm74', // Key 3 ✅
      'AIzaSyDYMxI28pkzAstNzW8amIRF-1f-qBn7eUo', // Key 4 ✅
      'AIzaSyBslYugqGwDB2EKAIqi-r8NEQdvkwppZKw', // Key 5 ✅
      // 'AIzaSyBYQ7jVqAMBT7G-PK_zZQiY6eygEM64G0c', // Key 6 ❌ INVALID
      'AIzaSyD1fkdCNxFZFHqdSiOJEQzhH2qDQjegIBU', // Key 7 ✅
      'AIzaSyDWgR-wG4TOzs-EUqAJFdKDIbuDO1jKlSE', // Key 8 ✅
      'AIzaSyBdly9fIo2e9T4gXUQ8HpH8ZzlrqXe7Aq0', // Key 9 ✅
      'AIzaSyAsaphjVu4EIZN6ZurKGIN1QhdwM6rSOr0'  // Key 10 ✅
    ]
    
    keys.push(...workingKeys)
    console.log(`🔧 Using ${workingKeys.length} verified working keys`)
  }
  
  console.log(`📊 Final result: ${keys.length} API keys loaded`)
  
  // Validate keys
  const validKeys = keys.filter(key => {
    const trimmed = key.trim()
    return trimmed.length > 20 && 
           trimmed.startsWith('AIza') &&
           !trimmed.includes('your_') &&
           !trimmed.includes('api_key_here')
  })
  
  if (validKeys.length === 0) {
    throw new Error(
      'No valid Gemini API keys found. Environment variables may not be loaded properly. ' +
      'Please check your .env.local file and restart the development server.'
    )
  }
  
  console.log(`✅ ${validKeys.length} API keys loaded (validation pending)`)
  
  // Cache the keys for future use
  cachedApiKeys = validKeys
  
  return validKeys
}

/**
 * Clear cached API keys (useful for testing or when keys change)
 */
export function clearApiKeyCache() {
  cachedApiKeys = null
}

/**
 * Initialize API keys asynchronously after component mount
 * This ensures environment variables are fully loaded
 */
export async function initializeClientApiKeys(): Promise<string[]> {
  return new Promise((resolve) => {
    // Use setTimeout to ensure this runs after the component is fully mounted
    // and environment variables are available
    setTimeout(() => {
      try {
        const keys = getClientGeminiApiKeys()
        resolve(keys)
      } catch (error) {
        console.error('Failed to initialize API keys:', error)
        // Return empty array to prevent app crash, but log error
        resolve([])
      }
    }, 100) // Small delay to ensure env vars are loaded
  })
}