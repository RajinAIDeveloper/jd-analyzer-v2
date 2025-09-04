interface ApiKeyStatus {
  key: string
  isActive: boolean
  requestCount: number
  lastUsed: number
  failures: number
  consecutiveFailures: number
  rateLimitResetTime?: number
}

interface RateLimitInfo {
  requestsPerMinute: number
  requestsPerHour: number  
  requestsPerDay: number
  tokensPerMinute: number
}

export class ApiKeyManager {
  private apiKeys: ApiKeyStatus[] = []
  private currentIndex = 0
  private readonly rateLimits: RateLimitInfo
  private readonly maxConsecutiveFailures = 3
  private readonly cooldownPeriod = 5 * 60 * 1000 // 5 minutes

  constructor(keys: string[]) {
    if (!keys || keys.length === 0) {
      throw new Error('At least one API key must be provided')
    }

    this.apiKeys = keys.map(key => ({
      key: key.trim(),
      isActive: true,
      requestCount: 0,
      lastUsed: 0,
      failures: 0,
      consecutiveFailures: 0
    }))

    // Gemini 1.5 Flash rate limits (free tier) - much more generous
    this.rateLimits = {
      requestsPerMinute: 15,  // 15 requests per minute
      requestsPerHour: 1500,  // 1,500 requests per hour  
      requestsPerDay: 1500,   // 1,500 requests per day
      tokensPerMinute: 1000000 // 1M tokens per minute
    }
  }

  /**
   * Get the next available API key using round-robin with health checks
   */
  getNextApiKey(): string {
    const now = Date.now()
    let attempts = 0
    const maxAttempts = this.apiKeys.length * 2

    while (attempts < maxAttempts) {
      const keyStatus = this.apiKeys[this.currentIndex]
      
      // Check if key is healthy and not rate limited
      if (this.isKeyAvailable(keyStatus, now)) {
        // Update usage tracking
        keyStatus.lastUsed = now
        keyStatus.requestCount++
        
        // Move to next key for round-robin
        this.currentIndex = (this.currentIndex + 1) % this.apiKeys.length
        
        return keyStatus.key
      }

      // Try next key
      this.currentIndex = (this.currentIndex + 1) % this.apiKeys.length
      attempts++
    }

    // All keys are rate limited or failed - wait for coolest one
    const coolestKey = this.getCoolestKey(now)
    if (coolestKey) {
      return coolestKey.key
    }

    throw new Error('All API keys are currently unavailable')
  }

  /**
   * Report successful API call
   */
  reportSuccess(apiKey: string): void {
    const keyStatus = this.findKeyStatus(apiKey)
    if (keyStatus) {
      keyStatus.consecutiveFailures = 0
      keyStatus.isActive = true
    }
  }

  /**
   * Report failed API call with error analysis
   */
  reportFailure(apiKey: string, error: any): void {
    const keyStatus = this.findKeyStatus(apiKey)
    if (!keyStatus) return

    keyStatus.failures++
    keyStatus.consecutiveFailures++

    // Analyze error type
    const errorMessage = error?.message || error?.toString() || ''
    const isRateLimit = errorMessage.includes('429') || errorMessage.includes('quota') || 
                       errorMessage.includes('rate limit')

    if (isRateLimit) {
      // Extract retry delay if provided
      const retryMatch = errorMessage.match(/retryDelay["']?\s*:\s*["']?(\d+)s/i)
      const retrySeconds = retryMatch ? parseInt(retryMatch[1]) : 60
      
      keyStatus.rateLimitResetTime = Date.now() + (retrySeconds * 1000)
      console.log(`API key rate limited, will retry after ${retrySeconds}s`)
    }

    // Deactivate key if too many consecutive failures
    if (keyStatus.consecutiveFailures >= this.maxConsecutiveFailures) {
      keyStatus.isActive = false
      console.warn(`API key deactivated after ${this.maxConsecutiveFailures} consecutive failures`)
      
      // Reactivate after cooldown period
      setTimeout(() => {
        keyStatus.isActive = true
        keyStatus.consecutiveFailures = 0
        console.log('API key reactivated after cooldown period')
      }, this.cooldownPeriod)
    }
  }

  /**
   * Get the number of active (non-rate-limited) API keys
   */
  getActiveKeyCount(): number {
    return this.apiKeys.filter(key => key.isActive).length
  }

  /**
   * Get comprehensive status of all API keys
   */
  getStatus(): {
    totalKeys: number
    activeKeys: number
    currentKey: string
    keyStatuses: Array<{
      key: string
      isActive: boolean
      requestCount: number
      failures: number
      lastUsed: string
      rateLimitStatus: 'available' | 'rate_limited' | 'cooldown'
    }>
  } {
    const now = Date.now()
    
    return {
      totalKeys: this.apiKeys.length,
      activeKeys: this.apiKeys.filter(k => k.isActive).length,
      currentKey: this.apiKeys[this.currentIndex]?.key || 'none',
      keyStatuses: this.apiKeys.map(keyStatus => ({
        key: `${keyStatus.key.substring(0, 10)}...`,
        isActive: keyStatus.isActive,
        requestCount: keyStatus.requestCount,
        failures: keyStatus.failures,
        lastUsed: keyStatus.lastUsed ? new Date(keyStatus.lastUsed).toLocaleTimeString() : 'never',
        rateLimitStatus: this.getRateLimitStatus(keyStatus, now)
      }))
    }
  }

  /**
   * Reset all keys to healthy state (useful for testing)
   */
  resetAllKeys(): void {
    this.apiKeys.forEach(keyStatus => {
      keyStatus.isActive = true
      keyStatus.consecutiveFailures = 0
      keyStatus.rateLimitResetTime = undefined
    })
    this.currentIndex = 0
  }

  /**
   * Get estimated delay before next available key
   */
  getEstimatedWaitTime(): number {
    const now = Date.now()
    
    // Find the key that will be available soonest
    let minWaitTime = Infinity
    
    for (const keyStatus of this.apiKeys) {
      if (keyStatus.isActive && !keyStatus.rateLimitResetTime) {
        return 0 // Key available now
      }
      
      if (keyStatus.rateLimitResetTime) {
        const waitTime = keyStatus.rateLimitResetTime - now
        if (waitTime < minWaitTime) {
          minWaitTime = waitTime
        }
      }
    }
    
    return minWaitTime === Infinity ? this.cooldownPeriod : Math.max(0, minWaitTime)
  }

  // Private helper methods

  private isKeyAvailable(keyStatus: ApiKeyStatus, now: number): boolean {
    if (!keyStatus.isActive) return false
    
    // Check rate limit cooldown
    if (keyStatus.rateLimitResetTime && now < keyStatus.rateLimitResetTime) {
      return false
    }
    
    // Check minute-based rate limiting
    const timeSinceLastUse = now - keyStatus.lastUsed
    if (timeSinceLastUse < (60 * 1000 / this.rateLimits.requestsPerMinute)) {
      return false
    }
    
    return true
  }

  private getCoolestKey(now: number): ApiKeyStatus | null {
    let coolestKey: ApiKeyStatus | null = null
    let coolestTime = Infinity

    for (const keyStatus of this.apiKeys) {
      if (!keyStatus.isActive) continue
      
      const nextAvailableTime = keyStatus.rateLimitResetTime || 
                               keyStatus.lastUsed + (60 * 1000 / this.rateLimits.requestsPerMinute)
      
      if (nextAvailableTime < coolestTime) {
        coolestTime = nextAvailableTime
        coolestKey = keyStatus
      }
    }
    
    return coolestKey
  }

  private findKeyStatus(apiKey: string): ApiKeyStatus | undefined {
    return this.apiKeys.find(k => k.key === apiKey)
  }

  private getRateLimitStatus(keyStatus: ApiKeyStatus, now: number): 'available' | 'rate_limited' | 'cooldown' {
    if (!keyStatus.isActive) return 'cooldown'
    if (keyStatus.rateLimitResetTime && now < keyStatus.rateLimitResetTime) return 'rate_limited'
    return 'available'
  }
}

// Singleton instance for global use
let globalApiKeyManager: ApiKeyManager | null = null

export function initializeApiKeyManager(keys: string[]): ApiKeyManager {
  globalApiKeyManager = new ApiKeyManager(keys)
  return globalApiKeyManager
}

export function getApiKeyManager(): ApiKeyManager {
  if (!globalApiKeyManager) {
    throw new Error('API Key Manager not initialized. Call initializeApiKeyManager first.')
  }
  return globalApiKeyManager
}