/**
 * API Key validation utility to test keys before using them
 */

import { GoogleGenerativeAI } from '@google/generative-ai'

export interface ApiKeyValidationResult {
  key: string
  isValid: boolean
  error?: string
  model?: string
  hasAccess?: boolean
}

/**
 * Test a single API key to see if it's valid and has access to the model
 */
export async function validateApiKey(apiKey: string, model: string = 'gemini-1.5-flash'): Promise<ApiKeyValidationResult> {
  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const generativeModel = genAI.getGenerativeModel({ model })
    
    // Try a simple test request
    const result = await generativeModel.generateContent('Test')
    const response = await result.response
    const text = response.text()
    
    return {
      key: `${apiKey.substring(0, 10)}...`,
      isValid: true,
      model,
      hasAccess: true
    }
  } catch (error: any) {
    let errorMessage = 'Unknown error'
    let isValid = false
    
    if (error.message) {
      if (error.message.includes('API Key not found') || error.message.includes('API_KEY_INVALID')) {
        errorMessage = 'Invalid or expired API key'
        isValid = false
      } else if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
        errorMessage = 'No access to this model'
        isValid = true // Key is valid but no model access
      } else if (error.message.includes('429') || error.message.includes('RATE_LIMIT_EXCEEDED')) {
        errorMessage = 'Rate limited (key is valid)'
        isValid = true
      } else {
        errorMessage = error.message.substring(0, 100)
      }
    }
    
    return {
      key: `${apiKey.substring(0, 10)}...`,
      isValid,
      error: errorMessage,
      model,
      hasAccess: false
    }
  }
}

/**
 * Validate all API keys and return results
 */
export async function validateAllApiKeys(apiKeys: string[]): Promise<ApiKeyValidationResult[]> {
  console.log(`🔍 Validating ${apiKeys.length} API keys...`)
  
  const validationPromises = apiKeys.map(key => validateApiKey(key))
  const results = await Promise.all(validationPromises)
  
  const validKeys = results.filter(r => r.isValid && r.hasAccess)
  const invalidKeys = results.filter(r => !r.isValid)
  const noAccessKeys = results.filter(r => r.isValid && !r.hasAccess)
  
  console.log(`✅ Valid keys with access: ${validKeys.length}`)
  console.log(`❌ Invalid/expired keys: ${invalidKeys.length}`)
  console.log(`🚫 Valid keys without model access: ${noAccessKeys.length}`)
  
  if (invalidKeys.length > 0) {
    console.log('❌ Invalid keys:', invalidKeys.map(k => `${k.key}: ${k.error}`))
  }
  
  return results
}

/**
 * Get only valid, working API keys
 */
export function getWorkingApiKeys(validationResults: ApiKeyValidationResult[], originalKeys: string[]): string[] {
  const workingKeys: string[] = []
  
  validationResults.forEach((result, index) => {
    if (result.isValid && result.hasAccess) {
      workingKeys.push(originalKeys[index])
    }
  })
  
  return workingKeys
}