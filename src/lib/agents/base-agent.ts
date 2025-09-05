import { GoogleGenerativeAI } from '@google/generative-ai'
import { WorkflowState } from '@/types'
import { getApiKeyManager, ApiKeyManager } from '@/lib/utils/api-key-manager'

export abstract class BaseAgent {
  protected apiKeyManager: ApiKeyManager
  protected generationConfig = {
    temperature: 0.1,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 8192,
  }
  
  constructor() {
    this.apiKeyManager = getApiKeyManager()
  }

  private getModelForApiKey(apiKey: string) {
    const genAI = new GoogleGenerativeAI(apiKey)
    return genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      generationConfig: this.generationConfig
    })
  }

  abstract execute(state: WorkflowState): Promise<Partial<WorkflowState>>
  
  protected async callGemini(prompt: string, context?: any, maxRetries: number = 3): Promise<any> {
    let lastError: unknown = null
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      let apiKey: string | undefined = undefined
      
      try {
        // Get next available API key
        apiKey = this.apiKeyManager.getNextApiKey()
        const model = this.getModelForApiKey(apiKey)
        
        // Add delay to respect rate limits (reduced for 1.5 Flash)
        if (attempt > 1) {
          const delay = this.calculateBackoffDelay(attempt - 1)
          console.log(`Retrying with backoff delay: ${delay}ms (attempt ${attempt}/${maxRetries})`)
          await this.sleep(delay)
        } else if (this.apiKeyManager.getActiveKeyCount() === 1) {
          // Add small delay only if using single API key to respect rate limits  
          await this.sleep(1000) // 1 second for single key usage
        }
        
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()
        
        // Report success to key manager
        this.apiKeyManager.reportSuccess(apiKey)
        
        return text
        
      } catch (error: unknown) {
        lastError = error
        const errorMessage = this.getErrorMessage(error)
        
        // Report failure to key manager if we have an apiKey
        if (apiKey) {
          this.apiKeyManager.reportFailure(apiKey, error)
        }
        
        const isRateLimit = errorMessage.includes('429') || 
                           errorMessage.includes('quota') ||
                           errorMessage.includes('rate limit')
        
        const isAuthError = errorMessage.includes('401') ||
                           errorMessage.includes('403') ||
                           errorMessage.includes('API key')
        
        const isNetworkError = errorMessage.includes('ECONNRESET') ||
                              errorMessage.includes('ENOTFOUND') ||
                              errorMessage.includes('ETIMEDOUT') ||
                              errorMessage.includes('QUIC_PROTOCOL_ERROR') ||
                              errorMessage.includes('CONNECTION_RESET') ||
                              errorMessage.includes('fetch failed') ||
                              errorMessage.includes('network error')
        
        console.error(`Gemini API error (attempt ${attempt}):`, {
          error: errorMessage,
          isRateLimit,
          isAuthError,
          isNetworkError,
          apiKeyUsed: apiKey ? `${apiKey.substring(0, 10)}...` : 'none'
        })
        
        // Don't retry for auth errors
        if (isAuthError && attempt === 1) {
          throw new Error(`Authentication failed: ${errorMessage}`)
        }
        
        // For the last attempt, throw the error
        if (attempt === maxRetries) {
          // Try to get estimated wait time
          const waitTime = this.apiKeyManager.getEstimatedWaitTime()
          const waitMessage = waitTime > 0 ? 
            ` (estimated wait time: ${Math.ceil(waitTime / 1000)}s)` : ''
          
          // Provide user-friendly error messages
          if (isNetworkError) {
            throw new Error(`Network connectivity issues detected. Please check your internet connection and try again.`)
          }
          
          if (isRateLimit) {
            throw new Error(`API rate limits exceeded. Please wait a few minutes and try again${waitMessage}.`)
          }
            
          throw new Error(`AI processing failed after ${maxRetries} attempts${waitMessage}: ${errorMessage}`)
        }
        
        // Wait before next retry based on error type
        let delay = this.calculateBackoffDelay(attempt - 1)
        
        if (isRateLimit) {
          delay = Math.min(delay, 60000) // Max 1 minute for rate limits
          console.log(`Rate limit detected, waiting ${delay}ms before retry...`)
        } else if (isNetworkError) {
          delay = Math.min(delay * 1.5, 30000) // Longer delay for network issues, max 30s
          console.log(`Network error detected, waiting ${delay}ms before retry...`)
        } else {
          console.log(`API error, waiting ${delay}ms before retry...`)
        }
        
        await this.sleep(delay)
      }
    }
    
    throw new Error(`AI processing failed: ${lastError}`)
  }

  protected async batchProcessWithGemini<T extends object>(
    items: any[], 
    promptTemplate: string, 
    schema?: any
  ): Promise<T[]> {
    const results: T[] = []
    const totalItems = items.length
    
    console.log(`Starting batch processing of ${totalItems} items with API key rotation...`)
    
    // Process sequentially to respect rate limits
    for (let i = 0; i < totalItems; i++) {
      const item = items[i]
      const prompt = this.formatPrompt(promptTemplate, item)
      
      try {
        console.log(`Processing item ${i + 1}/${totalItems}...`)
        const response = await this.callGemini(prompt)
        const parsed = this.parseResponse(response, schema)
        results.push(parsed)
        
        console.log(`✅ Successfully processed item ${i + 1}/${totalItems}`)
      } catch (error: unknown) {
        console.error(`❌ Error processing item ${i + 1}/${totalItems}:`, error)
        results.push({ 
          error: `Failed to process item ${i + 1}`, 
          errorMessage: this.getErrorMessage(error),
          rawItem: item 
        } as T)
      }
      
      // Intelligent delay based on API key manager status
      if (i < totalItems - 1) {
        const keyStatus = this.getApiKeyStatus()
        const delay = this.calculateOptimalDelay(keyStatus)
        
        console.log(`⏳ Waiting ${delay}ms before next request (${keyStatus.activeKeys}/${keyStatus.totalKeys} keys active)...`)
        await this.sleep(delay)
      }
    }
    
    const successCount = results.filter(r => !('error' in r)).length
    const errorCount = totalItems - successCount
    
    console.log(`Batch processing complete: ${successCount} success, ${errorCount} errors`)
    
    return results
  }

  private calculateOptimalDelay(keyStatus: any): number {
    const { activeKeys, totalKeys } = keyStatus
    
    if (activeKeys === 0) {
      // All keys are rate limited - wait longer
      return 30000 // 30 seconds
    }
    
    if (activeKeys >= 8) {
      // Many keys available - very short delay
      return 1000 // 1 second
    }
    
    if (activeKeys >= 6) {
      // Good number of keys available - short delay
      return 1500 // 1.5 seconds
    }
    
    if (activeKeys >= 4) {
      // Some keys available - moderate delay
      return 2000 // 2 seconds
    }
    
    if (activeKeys >= 2) {
      // Few keys available - longer delay
      return 4000 // 4 seconds
    }
    
    // Very few keys available - longest delay
    return 8000 // 8 seconds
  }

  protected formatPrompt(template: string, data: any): string {
    // Basic template formatting - can be enhanced
    return template.replace(/\{(\w+)\}/g, (match, key) => {
      return data[key] || match
    })
  }

  protected parseResponse(response: string, schema?: any): any {
    try {
      // Try to parse as JSON first
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1])
      }
      
      // If no JSON block, try to parse the entire response
      const cleanResponse = response.trim()
      if (cleanResponse.startsWith('{') || cleanResponse.startsWith('[')) {
        return JSON.parse(cleanResponse)
      }
      
      // Return as string if not JSON
      return cleanResponse
    } catch (error) {
      console.error('Error parsing response:', error)
      return { error: 'Failed to parse response', rawResponse: response }
    }
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  protected generateId(): string {
    return Math.random().toString(36).substr(2, 9)
  }

  protected calculateConfidence(factors: number[]): number {
    // Simple confidence calculation based on multiple factors
    const average = factors.reduce((sum, factor) => sum + factor, 0) / factors.length
    return Math.round(average * 100) / 100
  }

  protected calculateBackoffDelay(attempt: number): number {
    // Exponential backoff with jitter: 2^attempt * 2000 + random(0-2000)
    // More aggressive for rate limiting
    const baseDelay = Math.pow(2, attempt) * 2000
    const jitter = Math.random() * 2000
    return Math.min(baseDelay + jitter, 120000) // Max 2 minutes
  }

  protected getApiKeyStatus(): any {
    return this.apiKeyManager.getStatus()
  }

  protected getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message
    }
    if (typeof error === 'string') {
      return error
    }
    if (error && typeof error === 'object' && 'message' in error) {
      return String((error as any).message)
    }
    return 'Unknown error'
  }
}