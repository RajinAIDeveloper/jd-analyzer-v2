"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Edit, 
  ArrowRight,
  FileText,
  Star,
  MessageSquare,
  ArrowLeft,
  Eye,
  EyeOff,
  Users,
  BarChart3
} from 'lucide-react'
import { ValidationResult, ParsedDocument, QualityReviewDecision } from '@/types'

interface JDDecisionState {
  documentId: string
  decision?: QualityReviewDecision
  isViewing: boolean
}

interface AllJDsQualityReviewProps {
  documents: ParsedDocument[]
  validations: ValidationResult[]
  onAllDecisionsMade: (decisions: Record<string, QualityReviewDecision>) => void
  onBack: () => void
  isProcessing?: boolean
}

export function AllJDsQualityReview({ 
  documents, 
  validations, 
  onAllDecisionsMade, 
  onBack, 
  isProcessing = false 
}: AllJDsQualityReviewProps) {
  const [decisions, setDecisions] = useState<Record<string, QualityReviewDecision>>({})
  const [jdStates, setJDStates] = useState<Record<string, JDDecisionState>>(
    documents.reduce((acc, doc) => ({
      ...acc,
      [doc.id]: { documentId: doc.id, isViewing: false }
    }), {})
  )
  const [showSummary, setShowSummary] = useState(false)

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200'
    if (score >= 60) return 'text-blue-600 bg-blue-50 border-blue-200'  
    if (score >= 40) return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    return 'text-red-600 bg-red-50 border-red-200'
  }

  const getQualityIcon = (level: string) => {
    switch (level) {
      case 'Excellent': return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'Good': return <CheckCircle className="h-5 w-5 text-blue-600" />
      case 'Needs Work': return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case 'Poor': return <XCircle className="h-5 w-5 text-red-600" />
      default: return <FileText className="h-5 w-5 text-gray-600" />
    }
  }

  const getAccuracyWarning = (score: number) => {
    if (score < 40) return { 
      level: 'high', 
      message: 'May significantly reduce analysis accuracy (30-50% impact)',
      color: 'destructive'
    }
    if (score < 60) return { 
      level: 'medium', 
      message: 'May moderately impact analysis accuracy (15-30% impact)',
      color: 'warning' 
    }
    if (score < 80) return { 
      level: 'low', 
      message: 'Minor impact on analysis accuracy expected (5-15% impact)',
      color: 'secondary'
    }
    return null
  }

  const handleDecision = (documentId: string, action: 'use' | 'enhance' | 'skip', enhancedText?: string) => {
    const document = documents.find(d => d.id === documentId)
    if (!document) return

    const decision: QualityReviewDecision = {
      action,
      enhancedJD: enhancedText,
      confidence: 0.8, // Default confidence
      reason: action === 'skip' ? 'Quality too low for reliable analysis' : 
              action === 'enhance' ? 'JD enhanced for better accuracy' : 
              'Acceptable quality for analysis'
    }
    
    setDecisions(prev => ({
      ...prev,
      [documentId]: decision
    }))

    setJDStates(prev => ({
      ...prev,
      [documentId]: {
        ...prev[documentId],
        decision
      }
    }))
  }

  const toggleJDView = (documentId: string) => {
    setJDStates(prev => ({
      ...prev,
      [documentId]: {
        ...prev[documentId],
        isViewing: !prev[documentId].isViewing
      }
    }))
  }

  const getDecisionSummary = () => {
    const totalJDs = documents.length
    const decidedJDs = Object.keys(decisions).length
    const useAsIs = Object.values(decisions).filter(d => d.action === 'use').length
    const enhanced = Object.values(decisions).filter(d => d.action === 'enhance').length
    const skipped = Object.values(decisions).filter(d => d.action === 'skip').length
    const proceeding = useAsIs + enhanced

    return { totalJDs, decidedJDs, useAsIs, enhanced, skipped, proceeding }
  }

  const summary = getDecisionSummary()
  const canProceed = summary.decidedJDs === documents.length && summary.proceeding > 0

  const handleProceed = () => {
    if (canProceed) {
      // Filter out skipped JDs and only include decisions for proceeding JDs
      const proceedingDecisions = Object.fromEntries(
        Object.entries(decisions).filter(([_, decision]) => decision.action !== 'skip')
      )
      onAllDecisionsMade(proceedingDecisions)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header with Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onBack} disabled={isProcessing}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h2 className="text-2xl font-bold">Review All Job Descriptions</h2>
            <p className="text-muted-foreground">AI analysis complete for {documents.length} JDs - your decisions needed</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">Step 2 of 8</div>
          <Progress value={25} className="w-32 mt-1" />
        </div>
      </div>

      {/* Summary Card */}
      <Card className="border-2 border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Decision Summary
          </CardTitle>
          <CardDescription>
            Make decisions for all {documents.length} job descriptions to proceed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{summary.decidedJDs}/{summary.totalJDs}</div>
              <div className="text-xs text-muted-foreground">Decisions Made</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{summary.useAsIs}</div>
              <div className="text-xs text-muted-foreground">Use As-Is</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{summary.enhanced}</div>
              <div className="text-xs text-muted-foreground">Enhanced</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{summary.skipped}</div>
              <div className="text-xs text-muted-foreground">Skipped</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{summary.proceeding}</div>
              <div className="text-xs text-muted-foreground">Proceeding</div>
            </div>
          </div>
          
          <Progress value={(summary.decidedJDs / summary.totalJDs) * 100} className="mb-4" />
          
          {canProceed && (
            <div className="flex items-center justify-between">
              <Alert className="flex-1 mr-4">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Ready to proceed with {summary.proceeding} job description{summary.proceeding !== 1 ? 's' : ''}
                </AlertDescription>
              </Alert>
              <Button onClick={handleProceed} disabled={isProcessing} size="lg">
                <ArrowRight className="h-4 w-4 mr-2" />
                Continue to Salary & Context
              </Button>
            </div>
          )}
          
          {!canProceed && summary.decidedJDs === documents.length && summary.proceeding === 0 && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                You've skipped all job descriptions. At least one JD must be selected to proceed with analysis.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Individual JD Cards */}
      <div className="space-y-4">
        {documents.map((document, index) => {
          const validation = validations[index]
          const jdState = jdStates[document.id]
          const accuracyWarning = getAccuracyWarning(validation.overallScore)
          const hasDecision = decisions[document.id]

          return (
            <Card key={document.id} className={`transition-all ${
              hasDecision?.action === 'skip' ? 'opacity-50 bg-gray-50' : 
              hasDecision ? 'border-green-200 bg-green-50/30' : 
              'hover:shadow-md'
            }`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-6 w-6 text-primary" />
                      <div>
                        <CardTitle className="text-lg">
                          {document.sections.jobTitle || document.fileName}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-1">
                          {document.sections.department && (
                            <span>{document.sections.department}</span>
                          )}
                          <span>{document.metadata.wordCount} words</span>
                        </CardDescription>
                      </div>
                    </div>
                    
                    {/* Quality Score */}
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${getQualityColor(validation.overallScore)}`}>
                      {getQualityIcon(validation.qualityLevel)}
                      <div>
                        <div className="font-semibold">{validation.overallScore}/100</div>
                        <div className="text-xs opacity-80">{validation.qualityLevel}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {hasDecision && (
                      <Badge variant={
                        hasDecision.action === 'use' ? 'default' :
                        hasDecision.action === 'enhance' ? 'secondary' : 'outline'
                      }>
                        {hasDecision.action === 'use' ? 'Using As-Is' :
                         hasDecision.action === 'enhance' ? 'Enhanced' : 'Skipped'}
                      </Badge>
                    )}
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => toggleJDView(document.id)}
                      className="flex items-center gap-2"
                    >
                      {jdState.isViewing ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      {jdState.isViewing ? 'Hide Details' : 'View Details'}
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {jdState.isViewing && (
                <CardContent className="pt-0">
                  {/* JD Content Preview */}
                  <div className="mb-6">
                    <h4 className="font-medium mb-2">Job Description Content</h4>
                    <div className="p-4 bg-muted/30 rounded-lg max-h-40 overflow-y-auto border text-sm">
                      <pre className="whitespace-pre-wrap leading-relaxed">
                        {document.rawContent.substring(0, 500)}
                        {document.rawContent.length > 500 && '...\n\n[Content truncated - full content available in enhancement mode]'}
                      </pre>
                    </div>
                  </div>

                  {/* Quality Breakdown */}
                  <div className="mb-6">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      Quality Analysis Breakdown
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(validation.breakdown).map(([key, score]) => {
                        const labels: { [key: string]: string } = {
                          jobIdentification: 'Job ID',
                          keyResponsibilities: 'Responsibilities', 
                          interactions: 'Interactions',
                          majorDecisions: 'Decisions',
                          challenges: 'Challenges',
                          skillsRequired: 'Skills'
                        }
                        
                        return (
                          <div key={key} className="flex items-center justify-between p-2 bg-background rounded border">
                            <span className="text-sm font-medium">{labels[key] || key}</span>
                            <span className={`text-sm font-semibold px-2 py-1 rounded ${
                              score >= 80 ? 'bg-green-100 text-green-700' :
                              score >= 60 ? 'bg-blue-100 text-blue-700' :
                              score >= 40 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {score}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Issues and Recommendations */}
                  {(validation.missingElements.length > 0 || validation.recommendations.length > 0) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                      {validation.missingElements.length > 0 && (
                        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                          <h5 className="font-medium text-red-700 mb-2">Missing Elements</h5>
                          <ul className="space-y-1">
                            {validation.missingElements.slice(0, 3).map((element, idx) => (
                              <li key={idx} className="text-sm text-red-600 flex items-start gap-2">
                                <div className="w-1 h-1 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                                <span>{element}</span>
                              </li>
                            ))}
                            {validation.missingElements.length > 3 && (
                              <li className="text-xs text-red-500">+{validation.missingElements.length - 3} more</li>
                            )}
                          </ul>
                        </div>
                      )}

                      {validation.recommendations.length > 0 && (
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <h5 className="font-medium text-blue-700 mb-2">AI Suggestions</h5>
                          <ul className="space-y-1">
                            {validation.recommendations.slice(0, 3).map((rec, idx) => (
                              <li key={idx} className="text-sm text-blue-600 flex items-start gap-2">
                                <div className="w-1 h-1 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                                <span>{rec}</span>
                              </li>
                            ))}
                            {validation.recommendations.length > 3 && (
                              <li className="text-xs text-blue-500">+{validation.recommendations.length - 3} more</li>
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Accuracy Warning */}
                  {accuracyWarning && (
                    <Alert variant={accuracyWarning.color as any} className="mb-6">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Analysis Impact:</strong> {accuracyWarning.message}
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              )}

              {/* Decision Actions */}
              {!hasDecision && (
                <CardContent className="pt-0">
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-3">What would you like to do with this JD?</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {/* Use As-Is */}
                      <Button
                        variant="outline"
                        className="p-4 h-auto flex-col gap-2 hover:border-green-300 hover:bg-green-50"
                        onClick={() => handleDecision(document.id, 'use')}
                        disabled={isProcessing}
                      >
                        <CheckCircle className="h-6 w-6 text-green-600" />
                        <div className="text-center">
                          <div className="font-medium">Use As-Is</div>
                          <div className="text-xs text-muted-foreground">Proceed with current quality</div>
                        </div>
                      </Button>

                      {/* Enhance */}
                      <Button
                        variant="outline"
                        className="p-4 h-auto flex-col gap-2 hover:border-blue-300 hover:bg-blue-50"
                        onClick={() => handleDecision(document.id, 'enhance', document.rawContent)}
                        disabled={isProcessing}
                      >
                        <Edit className="h-6 w-6 text-blue-600" />
                        <div className="text-center">
                          <div className="font-medium">Enhance</div>
                          <div className="text-xs text-muted-foreground">Improve before analysis</div>
                        </div>
                      </Button>

                      {/* Skip */}
                      <Button
                        variant="outline"
                        className="p-4 h-auto flex-col gap-2 hover:border-gray-300 hover:bg-gray-50"
                        onClick={() => handleDecision(document.id, 'skip')}
                        disabled={isProcessing}
                      >
                        <XCircle className="h-6 w-6 text-gray-600" />
                        <div className="text-center">
                          <div className="font-medium">Skip</div>
                          <div className="text-xs text-muted-foreground">Exclude from analysis</div>
                        </div>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}

              {/* Show Decision Result */}
              {hasDecision && (
                <CardContent className="pt-0">
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {hasDecision.action === 'use' && <CheckCircle className="h-5 w-5 text-green-600" />}
                        {hasDecision.action === 'enhance' && <Edit className="h-5 w-5 text-blue-600" />}
                        {hasDecision.action === 'skip' && <XCircle className="h-5 w-5 text-gray-600" />}
                        <div>
                          <div className="font-medium">
                            {hasDecision.action === 'use' ? 'Using As-Is' :
                             hasDecision.action === 'enhance' ? 'Will be Enhanced' : 'Skipped'}
                          </div>
                          <div className="text-sm text-muted-foreground">{hasDecision.reason}</div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const newDecisions = { ...decisions }
                          delete newDecisions[document.id]
                          setDecisions(newDecisions)
                          setJDStates(prev => ({
                            ...prev,
                            [document.id]: {
                              ...prev[document.id],
                              decision: undefined
                            }
                          }))
                        }}
                        disabled={isProcessing}
                      >
                        Change Decision
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="text-center py-8">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Processing your decisions and preparing next step...</p>
        </div>
      )}
    </div>
  )
}