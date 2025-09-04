"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { WorkCategorization } from '@/types'
import { 
  PieChart, 
  Edit3, 
  Save, 
  RotateCcw, 
  Info,
  CheckCircle,
  AlertTriangle 
} from 'lucide-react'

interface WorkCategorizationDetailProps {
  categorization: WorkCategorization
  onUpdate?: (updated: WorkCategorization) => void
  readonly?: boolean
}

export function WorkCategorizationDetail({ 
  categorization, 
  onUpdate, 
  readonly = false 
}: WorkCategorizationDetailProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedPercentages, setEditedPercentages] = useState(categorization.percentages)
  const [showDetails, setShowDetails] = useState(false)

  const handleSave = () => {
    const total = editedPercentages.transactional + editedPercentages.strategic + editedPercentages.creative
    
    if (Math.abs(total - 100) > 1) {
      alert(`Percentages must total 100%. Current total: ${total}%`)
      return
    }

    const updated = {
      ...categorization,
      percentages: editedPercentages
    }

    onUpdate?.(updated)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedPercentages(categorization.percentages)
    setIsEditing(false)
  }

  const handleReset = () => {
    setEditedPercentages(categorization.originalPercentages)
  }

  const getBalanceColor = (assessment: string) => {
    if (assessment.toLowerCase().includes('balanced')) return 'text-green-600'
    if (assessment.toLowerCase().includes('concern') || assessment.toLowerCase().includes('imbalance')) return 'text-red-600'
    if (assessment.toLowerCase().includes('automation')) return 'text-yellow-600'
    return 'text-blue-600'
  }

  const getBalanceIcon = (assessment: string) => {
    if (assessment.toLowerCase().includes('balanced')) return <CheckCircle className="h-4 w-4 text-green-500" />
    if (assessment.toLowerCase().includes('concern') || assessment.toLowerCase().includes('imbalance')) return <AlertTriangle className="h-4 w-4 text-red-500" />
    return <Info className="h-4 w-4 text-blue-500" />
  }

  const currentPercentages = isEditing ? editedPercentages : categorization.percentages
  const total = currentPercentages.transactional + currentPercentages.strategic + currentPercentages.creative

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Work Categorization
            </CardTitle>
            <CardDescription>
              AI-analyzed work distribution based on job responsibilities
            </CardDescription>
          </div>
          
          {!readonly && (
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <Button size="sm" variant="outline" onClick={handleReset}>
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Reset
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSave}>
                    <Save className="h-3 w-3 mr-1" />
                    Save
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit3 className="h-3 w-3 mr-1" />
                  Edit
                </Button>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Percentage Overview */}
        <div className="grid gap-4">
          <div className="space-y-3">
            {/* Transactional */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  Transactional Work
                </Label>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={editedPercentages.transactional}
                      onChange={(e) => setEditedPercentages(prev => ({
                        ...prev,
                        transactional: Math.max(0, Math.min(100, parseInt(e.target.value) || 0))
                      }))}
                      className="w-16 h-8 text-center"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                ) : (
                  <span className="font-medium">{currentPercentages.transactional}%</span>
                )}
              </div>
              <Progress 
                value={currentPercentages.transactional} 
                className="h-2" 
                style={{'--progress-foreground': '#3b82f6'} as any}
              />
            </div>

            {/* Strategic */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  Strategic Work
                </Label>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={editedPercentages.strategic}
                      onChange={(e) => setEditedPercentages(prev => ({
                        ...prev,
                        strategic: Math.max(0, Math.min(100, parseInt(e.target.value) || 0))
                      }))}
                      className="w-16 h-8 text-center"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                ) : (
                  <span className="font-medium">{currentPercentages.strategic}%</span>
                )}
              </div>
              <Progress 
                value={currentPercentages.strategic} 
                className="h-2" 
                style={{'--progress-foreground': '#10b981'} as any}
              />
            </div>

            {/* Creative */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500" />
                  Creative/Innovative Work
                </Label>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={editedPercentages.creative}
                      onChange={(e) => setEditedPercentages(prev => ({
                        ...prev,
                        creative: Math.max(0, Math.min(100, parseInt(e.target.value) || 0))
                      }))}
                      className="w-16 h-8 text-center"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                ) : (
                  <span className="font-medium">{currentPercentages.creative}%</span>
                )}
              </div>
              <Progress 
                value={currentPercentages.creative} 
                className="h-2" 
                style={{'--progress-foreground': '#8b5cf6'} as any}
              />
            </div>
          </div>

          {/* Total validation */}
          {isEditing && (
            <div className="text-center">
              <div className={`text-sm font-medium ${
                Math.abs(total - 100) <= 1 ? 'text-green-600' : 'text-red-600'
              }`}>
                Total: {total}% {Math.abs(total - 100) > 1 && '(Must equal 100%)'}
              </div>
            </div>
          )}
        </div>

        {/* Balance Assessment */}
        <div className="p-4 bg-muted/50 rounded-lg">
          <div className="flex items-start gap-3">
            {getBalanceIcon(categorization.balanceAssessment)}
            <div className="flex-1">
              <h4 className="font-medium">Balance Assessment</h4>
              <p className={`text-sm mt-1 ${getBalanceColor(categorization.balanceAssessment)}`}>
                {categorization.balanceAssessment}
              </p>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {categorization.recommendations && categorization.recommendations.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Recommendations</h4>
            <ul className="space-y-1">
              {categorization.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Detailed Breakdown */}
        <div className="space-y-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowDetails(!showDetails)}
            className="p-0 h-auto font-medium"
          >
            {showDetails ? 'Hide' : 'Show'} Detailed Breakdown
          </Button>
          
          {showDetails && (
            <div className="space-y-4 pt-2 border-t">
              {categorization.responsibilities && categorization.responsibilities.length > 0 ? (
                <>
                  {['Transactional', 'Strategic', 'Creative'].map(category => {
                    const categoryTasks = categorization.responsibilities.filter(
                      r => r.category === category
                    )
                    
                    if (categoryTasks.length === 0) return null
                    
                    const categoryColor = category === 'Transactional' ? 'blue' : 
                                        category === 'Strategic' ? 'green' : 'purple'
                    
                    return (
                      <div key={category} className="space-y-2">
                        <h5 className={`font-medium text-${categoryColor}-700`}>
                          {category} Tasks ({categoryTasks.length})
                        </h5>
                        <ul className="space-y-1 pl-4">
                          {categoryTasks.map((task, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground">
                              <div className="flex justify-between">
                                <span>• {task.description}</span>
                                <span className="text-xs font-medium ml-2">
                                  {task.timePercentage}%
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  Detailed task breakdown not available
                </p>
              )}
            </div>
          )}
        </div>

        {/* Original vs Current */}
        {(!isEditing && 
          (categorization.percentages.transactional !== categorization.originalPercentages.transactional ||
           categorization.percentages.strategic !== categorization.originalPercentages.strategic ||
           categorization.percentages.creative !== categorization.originalPercentages.creative)) && (
          <div className="text-xs text-muted-foreground pt-2 border-t">
            <strong>Original AI Analysis:</strong> {categorization.originalPercentages.transactional}% Transactional, {categorization.originalPercentages.strategic}% Strategic, {categorization.originalPercentages.creative}% Creative
          </div>
        )}
      </CardContent>
    </Card>
  )
}