"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowRight, 
  ArrowLeft, 
  BarChart3, 
  Clock, 
  Target, 
  Lightbulb,
  Info,
  CheckCircle,
  AlertTriangle,
  Shuffle,
  RefreshCw,
  Plus,
  Eye,
  EyeOff
} from 'lucide-react'
import { WorkCategorization, WorkCategorizationAdjustment, ParsedDocument } from '@/types'

interface WorkCategorizationAdjusterProps {
  documents: ParsedDocument[]
  initialCategorizations: WorkCategorization[]
  onComplete: (adjustments: WorkCategorizationAdjustment[]) => void
  onBack: () => void
  isProcessing?: boolean
}

interface WorkItem {
  id: string
  description: string
  category: 'transactional' | 'strategic' | 'creative'
  timePercentage: number
  confidence: number
  aiReasoning?: string
  frequency: {
    type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'as-needed'
    count: number // how many times per period
    timePerInstance: number // hours per instance
  }
  complexity: number // 1-5 scale
  userAdjusted: boolean
}

interface CategoryStats {
  transactional: number
  strategic: number  
  creative: number
  total?: number
}

export function WorkCategorizationAdjuster({ 
  documents, 
  initialCategorizations, 
  onComplete, 
  onBack, 
  isProcessing = false 
}: WorkCategorizationAdjusterProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [adjustments, setAdjustments] = useState<WorkCategorizationAdjustment[]>([])
  const [showAIReasoning, setShowAIReasoning] = useState(false)
  const [additionalWork, setAdditionalWork] = useState<string[]>([])
  const [newWorkItem, setNewWorkItem] = useState('')
  const [userNotes, setUserNotes] = useState('')
  
  // Enhanced work item management
  const [workItems, setWorkItems] = useState<Record<string, WorkItem[]>>({})
  const [showFrequencyAnalysis, setShowFrequencyAnalysis] = useState(false)
  const [selectedWorkItem, setSelectedWorkItem] = useState<string | null>(null)

  const currentDocument = documents[currentIndex]
  const currentCategorization = initialCategorizations[currentIndex]

  // Initialize adjustments
  useEffect(() => {
    setAdjustments(initialCategorizations.map(cat => ({
      jdId: cat.jdId,
      originalPercentages: { ...cat.percentages },
      adjustedPercentages: { ...cat.percentages },
      additionalWork: [],
      userNotes: ''
    })))
  }, [initialCategorizations])

  // Initialize work items from AI categorization
  useEffect(() => {
    const initialWorkItems: Record<string, WorkItem[]> = {}
    
    initialCategorizations.forEach(cat => {
      const items: WorkItem[] = cat.responsibilities.map((resp, index) => ({
        id: `${cat.jdId}_${index}`,
        description: resp.description,
        category: resp.category as 'transactional' | 'strategic' | 'creative',
        timePercentage: resp.timePercentage,
        confidence: 0.8, // Default AI confidence
        aiReasoning: `AI categorized this as ${resp.category} based on task characteristics`,
        frequency: {
          type: getEstimatedFrequency(resp.description, resp.category),
          count: getEstimatedCount(resp.description, resp.category),
          timePerInstance: getEstimatedTimePerInstance(resp.description, resp.category)
        },
        complexity: getEstimatedComplexity(resp.description, resp.category),
        userAdjusted: false
      }))
      
      initialWorkItems[cat.jdId] = items
    })
    
    setWorkItems(initialWorkItems)
  }, [initialCategorizations])

  // Helper functions for initial frequency estimation
  const getEstimatedFrequency = (description: string, category: string): 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'as-needed' => {
    const text = description.toLowerCase()
    if (text.includes('daily') || text.includes('every day') || category === 'transactional') return 'daily'
    if (text.includes('weekly') || text.includes('every week')) return 'weekly'
    if (text.includes('monthly') || text.includes('every month')) return 'monthly'
    if (text.includes('quarterly') || text.includes('annual')) return 'quarterly'
    return category === 'strategic' ? 'weekly' : 'monthly'
  }

  const getEstimatedCount = (description: string, category: string): number => {
    const text = description.toLowerCase()
    if (text.includes('multiple times') || text.includes('several times')) return 3
    if (text.includes('once') || text.includes('one time')) return 1
    return category === 'transactional' ? 5 : category === 'strategic' ? 2 : 1
  }

  const getEstimatedTimePerInstance = (description: string, category: string): number => {
    const text = description.toLowerCase()
    if (text.includes('quick') || text.includes('brief') || category === 'transactional') return 0.5
    if (text.includes('detailed') || text.includes('comprehensive') || category === 'strategic') return 2
    if (text.includes('complex') || text.includes('in-depth') || category === 'creative') return 4
    return category === 'transactional' ? 0.5 : category === 'strategic' ? 2 : 3
  }

  const getEstimatedComplexity = (description: string, category: string): number => {
    const text = description.toLowerCase()
    if (text.includes('simple') || text.includes('routine') || category === 'transactional') return 2
    if (text.includes('complex') || text.includes('strategic') || category === 'strategic') return 4
    if (text.includes('innovative') || text.includes('creative') || category === 'creative') return 5
    return category === 'transactional' ? 2 : category === 'strategic' ? 3 : 4
  }

  // Calculate accurate percentages based on frequency × complexity
  const calculateAccuratePercentages = (jdId: string): CategoryStats => {
    const items = workItems[jdId] || []
    if (items.length === 0) return { transactional: 33, strategic: 33, creative: 34 }

    let totalWeightedTime = 0
    const categoryTimes: CategoryStats = { transactional: 0, strategic: 0, creative: 0 }

    items.forEach(item => {
      // Convert frequency to monthly equivalent for standardization
      let monthlyInstances = 0
      switch (item.frequency.type) {
        case 'daily': monthlyInstances = item.frequency.count * 22; break // 22 working days
        case 'weekly': monthlyInstances = item.frequency.count * 4.3; break // ~4.3 weeks per month
        case 'monthly': monthlyInstances = item.frequency.count; break
        case 'quarterly': monthlyInstances = item.frequency.count / 3; break
        case 'as-needed': monthlyInstances = item.frequency.count * 0.5; break // Estimate
      }

      // Calculate weighted time = monthly instances × time per instance × complexity
      const weightedTime = monthlyInstances * item.frequency.timePerInstance * item.complexity

      categoryTimes[item.category] += weightedTime
      totalWeightedTime += weightedTime
    })

    if (totalWeightedTime === 0) return { transactional: 33, strategic: 33, creative: 34 }

    // Convert to percentages
    const percentages: CategoryStats = {
      transactional: Math.round((categoryTimes.transactional / totalWeightedTime) * 100),
      strategic: Math.round((categoryTimes.strategic / totalWeightedTime) * 100),
      creative: Math.round((categoryTimes.creative / totalWeightedTime) * 100)
    }

    // Ensure total is 100%
    const total = percentages.transactional + percentages.strategic + percentages.creative
    if (total !== 100) {
      const difference = 100 - total
      // Add/subtract from the largest category
      const maxCategory = Object.keys(percentages).reduce((a, b) => 
        percentages[a as keyof CategoryStats] > percentages[b as keyof CategoryStats] ? a : b
      ) as keyof CategoryStats
      percentages[maxCategory] += difference
    }

    return percentages
  }

  // Update work item
  const updateWorkItem = (itemId: string, updates: Partial<WorkItem>) => {
    const currentJdId = currentDocument?.id || ''
    setWorkItems(prev => ({
      ...prev,
      [currentJdId]: prev[currentJdId]?.map(item => 
        item.id === itemId 
          ? { ...item, ...updates, userAdjusted: true }
          : item
      ) || []
    }))

    // Recalculate percentages after work item update
    setTimeout(() => {
      const newPercentages = calculateAccuratePercentages(currentJdId)
      setAdjustments(prev => prev.map((adj, idx) => 
        idx === currentIndex 
          ? { ...adj, adjustedPercentages: newPercentages }
          : adj
      ))
    }, 100)
  }

  // Add new work item
  const addNewWorkItem = (description: string, category: 'transactional' | 'strategic' | 'creative') => {
    const currentJdId = currentDocument?.id || ''
    const newItem: WorkItem = {
      id: `${currentJdId}_${Date.now()}`,
      description,
      category,
      timePercentage: 0,
      confidence: 1, // User-added items have full confidence
      frequency: {
        type: 'weekly',
        count: 1,
        timePerInstance: 1
      },
      complexity: 3,
      userAdjusted: true
    }

    setWorkItems(prev => ({
      ...prev,
      [currentJdId]: [...(prev[currentJdId] || []), newItem]
    }))

    // Recalculate percentages
    setTimeout(() => {
      const newPercentages = calculateAccuratePercentages(currentJdId)
      setAdjustments(prev => prev.map((adj, idx) => 
        idx === currentIndex 
          ? { ...adj, adjustedPercentages: newPercentages }
          : adj
      ))
    }, 100)
  }

  const currentAdjustment = adjustments[currentIndex]

  const updatePercentage = (category: 'transactional' | 'strategic' | 'creative', value: number) => {
    setAdjustments(prev => prev.map((adj, idx) => {
      if (idx === currentIndex) {
        const newPercentages = { ...adj.adjustedPercentages }
        const oldValue = newPercentages[category]
        const difference = value - oldValue
        
        // Adjust the new category
        newPercentages[category] = value
        
        // Distribute the difference among other categories proportionally
        const otherCategories = Object.keys(newPercentages).filter(k => k !== category) as Array<keyof typeof newPercentages>
        const otherTotal = otherCategories.reduce((sum, cat) => sum + newPercentages[cat], 0)
        
        if (otherTotal > 0) {
          otherCategories.forEach(cat => {
            const proportion = newPercentages[cat] / otherTotal
            newPercentages[cat] = Math.max(0, newPercentages[cat] - (difference * proportion))
          })
        }
        
        // Ensure total is 100%
        const total = Object.values(newPercentages).reduce((sum, val) => sum + val, 0)
        if (total !== 100) {
          const adjustment = (100 - total) / otherCategories.length
          otherCategories.forEach(cat => {
            newPercentages[cat] = Math.max(0, Math.min(100, newPercentages[cat] + adjustment))
          })
        }
        
        return { ...adj, adjustedPercentages: newPercentages }
      }
      return adj
    }))
  }

  const resetToAIRecommendation = () => {
    setAdjustments(prev => prev.map((adj, idx) => 
      idx === currentIndex 
        ? { ...adj, adjustedPercentages: { ...adj.originalPercentages } }
        : adj
    ))
  }

  const balancePercentages = () => {
    setAdjustments(prev => prev.map((adj, idx) => 
      idx === currentIndex 
        ? { 
            ...adj, 
            adjustedPercentages: { 
              transactional: 33, 
              strategic: 33, 
              creative: 34 
            } 
          }
        : adj
    ))
  }

  const addAdditionalWork = () => {
    if (newWorkItem.trim()) {
      const updatedWork = [...additionalWork, newWorkItem.trim()]
      setAdditionalWork(updatedWork)
      
      setAdjustments(prev => prev.map((adj, idx) => 
        idx === currentIndex 
          ? { ...adj, additionalWork: updatedWork }
          : adj
      ))
      
      setNewWorkItem('')
    }
  }

  const removeAdditionalWork = (index: number) => {
    const updatedWork = additionalWork.filter((_, i) => i !== index)
    setAdditionalWork(updatedWork)
    
    setAdjustments(prev => prev.map((adj, idx) => 
      idx === currentIndex 
        ? { ...adj, additionalWork: updatedWork }
        : adj
    ))
  }

  const updateUserNotes = (notes: string) => {
    setUserNotes(notes)
    setAdjustments(prev => prev.map((adj, idx) => 
      idx === currentIndex 
        ? { ...adj, userNotes: notes }
        : adj
    ))
  }

  const getBalanceAssessment = (percentages: { transactional: number; strategic: number; creative: number }) => {
    const { transactional, strategic, creative } = percentages
    
    if (transactional > 70) {
      return { 
        level: 'high-operational', 
        message: 'Heavily operational role - consider automation opportunities',
        color: 'text-orange-600'
      }
    }
    
    if (strategic > 60) {
      return { 
        level: 'strategic', 
        message: 'Strategic role with high-level responsibilities',
        color: 'text-blue-600'
      }
    }
    
    if (creative > 50) {
      return { 
        level: 'creative', 
        message: 'Creative role requiring innovation and original thinking',
        color: 'text-purple-600'
      }
    }
    
    if (Math.max(transactional, strategic, creative) - Math.min(transactional, strategic, creative) < 20) {
      return { 
        level: 'balanced', 
        message: 'Well-balanced role across all work categories',
        color: 'text-green-600'
      }
    }
    
    return { 
      level: 'mixed', 
      message: 'Mixed role with varied responsibilities',
      color: 'text-gray-600'
    }
  }

  const calculateAccuracyImpact = () => {
    if (!currentAdjustment) return 0
    
    const { originalPercentages, adjustedPercentages } = currentAdjustment
    const totalChange = Object.keys(originalPercentages).reduce((sum, key) => {
      const k = key as keyof typeof originalPercentages
      return sum + Math.abs(originalPercentages[k] - adjustedPercentages[k])
    }, 0)
    
    return Math.min(15, totalChange / 10) // Max 15% accuracy improvement
  }

  const navigateNext = () => {
    if (currentIndex < documents.length - 1) {
      setCurrentIndex(currentIndex + 1)
      // Load state for next document
      const nextAdjustment = adjustments[currentIndex + 1]
      if (nextAdjustment) {
        setAdditionalWork(nextAdjustment.additionalWork || [])
        setUserNotes(nextAdjustment.userNotes || '')
      }
    } else {
      onComplete(adjustments)
    }
  }

  const navigatePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      // Load state for previous document
      const prevAdjustment = adjustments[currentIndex - 1]
      if (prevAdjustment) {
        setAdditionalWork(prevAdjustment.additionalWork || [])
        setUserNotes(prevAdjustment.userNotes || '')
      }
    } else {
      onBack()
    }
  }

  const balance = currentAdjustment ? getBalanceAssessment(currentAdjustment.adjustedPercentages) : null
  const accuracyImprovement = calculateAccuracyImpact()

  if (!currentDocument || !currentCategorization || !currentAdjustment) {
    return <div>Loading...</div>
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Work Categorization Review</h2>
          <p className="text-muted-foreground">
            Review and adjust AI categorization for{' '}
            <span className="font-medium">{currentDocument.sections.jobTitle}</span>
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">
            JD {currentIndex + 1} of {documents.length} • Step 5 of 8
          </div>
          <Progress value={62.5} className="w-32 mt-1" />
        </div>
      </div>

      {/* Document Navigation */}
      {documents.length > 1 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Button 
                variant="outline" 
                size="sm"
                onClick={navigatePrevious}
                disabled={isProcessing}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {currentIndex === 0 ? 'Back to Context' : 'Previous JD'}
              </Button>
              
              <div className="flex items-center gap-2">
                {documents.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${
                      idx === currentIndex 
                        ? 'bg-primary' 
                        : idx < currentIndex 
                          ? 'bg-green-500' 
                          : 'bg-muted'
                    }`}
                    onClick={() => setCurrentIndex(idx)}
                  />
                ))}
              </div>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={navigateNext}
                disabled={isProcessing}
              >
                {currentIndex === documents.length - 1 ? 'Complete Review' : 'Next JD'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Analysis Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                AI Work Categorization Analysis
              </CardTitle>
              <CardDescription>
                AI analyzed {currentCategorization.responsibilities?.length || 0} responsibilities
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAIReasoning(!showAIReasoning)}
            >
              {showAIReasoning ? 'Hide' : 'Show'} AI Reasoning
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {showAIReasoning && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>AI Analysis:</strong> Work categorization completed using advanced pattern recognition.
              </AlertDescription>
            </Alert>
          )}

          {/* Enhanced Work Items with Frequency Analysis */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Work Items Analysis</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFrequencyAnalysis(!showFrequencyAnalysis)}
              >
                {showFrequencyAnalysis ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                {showFrequencyAnalysis ? 'Hide Details' : 'Show Frequency Details'}
              </Button>
            </div>
            
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {workItems[currentDocument?.id]?.map((item) => (
                <div key={item.id} className="border rounded-lg p-3 space-y-3">
                  {/* Work Item Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.description}</p>
                      {item.aiReasoning && !item.userAdjusted && (
                        <p className="text-xs text-muted-foreground mt-1">{item.aiReasoning}</p>
                      )}
                    </div>
                    <Badge 
                      variant={
                        item.category === 'transactional' ? 'secondary' :
                        item.category === 'strategic' ? 'default' : 'outline'
                      }
                      className="ml-2"
                    >
                      {item.category}
                    </Badge>
                  </div>

                  {/* Frequency Analysis (Expandable) */}
                  {showFrequencyAnalysis && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t">
                      {/* Frequency Selection */}
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Frequency</label>
                        <select
                          value={item.frequency.type}
                          onChange={(e) => updateWorkItem(item.id, {
                            frequency: { 
                              ...item.frequency, 
                              type: e.target.value as any 
                            }
                          })}
                          className="w-full text-xs p-1 border rounded"
                        >
                          <option value="daily">Daily</option>
                          <option value="weekly">Weekly</option>
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="as-needed">As Needed</option>
                        </select>
                      </div>

                      {/* Count per Period */}
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Count per Period</label>
                        <input
                          type="number"
                          value={item.frequency.count}
                          onChange={(e) => updateWorkItem(item.id, {
                            frequency: { 
                              ...item.frequency, 
                              count: parseInt(e.target.value) || 1 
                            }
                          })}
                          min="1"
                          max="20"
                          className="w-full text-xs p-1 border rounded"
                        />
                      </div>

                      {/* Time per Instance */}
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Hours per Instance</label>
                        <input
                          type="number"
                          value={item.frequency.timePerInstance}
                          onChange={(e) => updateWorkItem(item.id, {
                            frequency: { 
                              ...item.frequency, 
                              timePerInstance: parseFloat(e.target.value) || 0.5 
                            }
                          })}
                          min="0.1"
                          max="40"
                          step="0.1"
                          className="w-full text-xs p-1 border rounded"
                        />
                      </div>

                      {/* Complexity */}
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Complexity (1-5)</label>
                        <input
                          type="range"
                          value={item.complexity}
                          onChange={(e) => updateWorkItem(item.id, {
                            complexity: parseInt(e.target.value)
                          })}
                          min="1"
                          max="5"
                          className="w-full"
                        />
                        <div className="text-xs text-center text-muted-foreground">
                          {item.complexity} - {['', 'Simple', 'Easy', 'Moderate', 'Complex', 'Very Complex'][item.complexity]}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Category Selection */}
                  {showFrequencyAnalysis && (
                    <div className="pt-2 border-t">
                      <label className="text-xs font-medium text-muted-foreground">Category</label>
                      <div className="flex gap-2 mt-1">
                        {(['transactional', 'strategic', 'creative'] as const).map(category => (
                          <Button
                            key={category}
                            variant={item.category === category ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateWorkItem(item.id, { category })}
                            className="flex-1 text-xs"
                          >
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Impact Preview */}
                  {showFrequencyAnalysis && (
                    <div className="pt-2 border-t bg-muted/30 -mx-3 -mb-3 p-2">
                      <div className="text-xs text-muted-foreground">
                        <strong>Monthly Impact:</strong> {
                          (() => {
                            const monthlyHours = item.frequency.type === 'daily' ? item.frequency.count * 22 * item.frequency.timePerInstance :
                                               item.frequency.type === 'weekly' ? item.frequency.count * 4.3 * item.frequency.timePerInstance :
                                               item.frequency.type === 'monthly' ? item.frequency.count * item.frequency.timePerInstance :
                                               item.frequency.type === 'quarterly' ? item.frequency.count * item.frequency.timePerInstance / 3 :
                                               item.frequency.count * 0.5 * item.frequency.timePerInstance
                            return Math.round(monthlyHours * item.complexity)
                          })()
                        } weighted hours
                      </div>
                    </div>
                  )}
                </div>
              )) || (
                <div className="text-center py-4 text-muted-foreground">
                  <p className="text-sm">Loading work items...</p>
                </div>
              )}
            </div>

            {/* Add New Work Item */}
            {showFrequencyAnalysis && (
              <div className="border-t pt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newWorkItem}
                    onChange={(e) => setNewWorkItem(e.target.value)}
                    placeholder="Add additional work item..."
                    className="flex-1 text-sm p-2 border rounded"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newWorkItem.trim()) {
                        addNewWorkItem(newWorkItem.trim(), 'strategic')
                        setNewWorkItem('')
                      }
                    }}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (newWorkItem.trim()) {
                        addNewWorkItem(newWorkItem.trim(), 'strategic')
                        setNewWorkItem('')
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Auto-Calculate Button */}
            <div className="border-t pt-4">
              <Button
                onClick={() => {
                  const newPercentages = calculateAccuratePercentages(currentDocument?.id || '')
                  setAdjustments(prev => prev.map((adj, idx) => 
                    idx === currentIndex 
                      ? { ...adj, adjustedPercentages: newPercentages }
                      : adj
                  ))
                }}
                variant="default"
                size="sm"
                className="w-full"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Recalculate Percentages from Frequency Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Adjustment Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Adjust Work Distribution
          </CardTitle>
          <CardDescription>
            Fine-tune the percentages based on your knowledge of the role
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Percentage Sliders */}
          <div className="grid gap-6">
            {/* Transactional Work */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">Transactional Work</span>
                  <Badge variant="outline" className="text-xs">
                    Routine, Process-driven
                  </Badge>
                </div>
                <span className="text-lg font-semibold text-blue-600">
                  {Math.round(currentAdjustment.adjustedPercentages.transactional)}%
                </span>
              </div>
              <Slider
                value={[currentAdjustment.adjustedPercentages.transactional]}
                onValueChange={([value]) => updatePercentage('transactional', value)}
                max={100}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Data entry, standard processes, routine tasks, administrative work
              </p>
            </div>

            {/* Strategic Work */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-green-600" />
                  <span className="font-medium">Strategic Work</span>
                  <Badge variant="outline" className="text-xs">
                    Planning, Analysis
                  </Badge>
                </div>
                <span className="text-lg font-semibold text-green-600">
                  {Math.round(currentAdjustment.adjustedPercentages.strategic)}%
                </span>
              </div>
              <Slider
                value={[currentAdjustment.adjustedPercentages.strategic]}
                onValueChange={([value]) => updatePercentage('strategic', value)}
                max={100}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Strategic planning, analysis, decision-making, leadership activities
              </p>
            </div>

            {/* Creative Work */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-purple-600" />
                  <span className="font-medium">Creative Work</span>
                  <Badge variant="outline" className="text-xs">
                    Innovation, Problem-solving
                  </Badge>
                </div>
                <span className="text-lg font-semibold text-purple-600">
                  {Math.round(currentAdjustment.adjustedPercentages.creative)}%
                </span>
              </div>
              <Slider
                value={[currentAdjustment.adjustedPercentages.creative]}
                onValueChange={([value]) => updatePercentage('creative', value)}
                max={100}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Innovation, creative problem-solving, design, original thinking
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={resetToAIRecommendation}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset to AI
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={balancePercentages}
            >
              <Shuffle className="h-4 w-4 mr-2" />
              Balance (33/33/34)
            </Button>
            
            {balance && (
              <div className={`ml-auto text-sm ${balance.color}`}>
                <strong>Assessment:</strong> {balance.message}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Additional Work Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Additional Work Scope
          </CardTitle>
          <CardDescription>
            Add any work performed beyond the JD responsibilities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Additional Work */}
          {additionalWork.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Additional Responsibilities:</h4>
              <div className="flex flex-wrap gap-2">
                {additionalWork.map((work, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {work}
                    <button
                      onClick={() => removeAdditionalWork(index)}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Add New Work */}
          <div className="flex gap-2">
            <Textarea
              value={newWorkItem}
              onChange={(e) => setNewWorkItem(e.target.value)}
              placeholder="Describe additional work not covered in the JD..."
              className="flex-1 min-h-[80px]"
            />
            <Button
              onClick={addAdditionalWork}
              disabled={!newWorkItem.trim()}
              className="self-end"
            >
              Add Work
            </Button>
          </div>

          {/* User Notes */}
          <div>
            <h4 className="text-sm font-medium mb-2">Notes (Optional)</h4>
            <Textarea
              value={userNotes}
              onChange={(e) => updateUserNotes(e.target.value)}
              placeholder="Any additional notes about this role's work distribution..."
              className="min-h-[60px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Accuracy Impact */}
      {accuracyImprovement > 0 && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Accuracy Improvement:</strong> Your adjustments may improve analysis accuracy by up to {accuracyImprovement.toFixed(1)}%
          </AlertDescription>
        </Alert>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 border-t">
        <Button 
          variant="outline" 
          onClick={navigatePrevious}
          disabled={isProcessing}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {currentIndex === 0 ? 'Back to Context' : 'Previous JD'}
        </Button>
        
        <div className="flex items-center gap-4">
          {currentIndex < documents.length - 1 ? (
            <Button 
              onClick={navigateNext}
              disabled={isProcessing}
            >
              Next JD ({documents.length - currentIndex - 1} remaining)
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button 
              onClick={navigateNext}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  Complete Categorization Review
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}