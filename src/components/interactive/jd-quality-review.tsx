"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Textarea } from '@/components/ui/textarea'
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
  EyeOff
} from 'lucide-react'
import { ValidationResult, ParsedDocument, QualityReviewDecision } from '@/types'

interface JDQualityReviewProps {
  document: ParsedDocument
  validation: ValidationResult
  onDecision: (decision: QualityReviewDecision) => void
  onBack: () => void
  isProcessing?: boolean
}

export function JDQualityReview({ 
  document, 
  validation, 
  onDecision, 
  onBack, 
  isProcessing = false 
}: JDQualityReviewProps) {
  const [showEnhancer, setShowEnhancer] = useState(false)
  const [enhancedJD, setEnhancedJD] = useState(document.rawContent)
  const [showFullJD, setShowFullJD] = useState(false)
  const [confidence, setConfidence] = useState(3)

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
      message: 'Using this JD may significantly reduce analysis accuracy (30-50% impact)',
      color: 'destructive'
    }
    if (score < 60) return { 
      level: 'medium', 
      message: 'Using this JD may moderately impact analysis accuracy (15-30% impact)',
      color: 'warning' 
    }
    if (score < 80) return { 
      level: 'low', 
      message: 'Minor impact on analysis accuracy expected (5-15% impact)',
      color: 'secondary'
    }
    return null
  }

  const accuracyWarning = getAccuracyWarning(validation.overallScore)

  const handleDecision = (action: 'use' | 'enhance' | 'skip', enhancedText?: string) => {
    const decision: QualityReviewDecision = {
      action,
      enhancedJD: enhancedText,
      confidence: confidence / 5, // Convert to 0-1 scale
      reason: action === 'skip' ? 'Quality too low for reliable analysis' : 
              action === 'enhance' ? 'JD enhanced for better accuracy' : 
              'Acceptable quality for analysis'
    }
    
    onDecision(decision)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header with Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onBack} disabled={isProcessing}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h2 className="text-2xl font-bold">Job Description Quality Review</h2>
            <p className="text-muted-foreground">AI analysis complete - your decision needed</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">Step 2 of 8</div>
          <Progress value={25} className="w-32 mt-1" />
        </div>
      </div>

      {/* JD Overview Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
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
                  <span>{document.metadata.estimatedReadingTime} min read</span>
                </CardDescription>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowFullJD(!showFullJD)}
              className="flex items-center gap-2"
            >
              {showFullJD ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showFullJD ? 'Hide' : 'Show'} Full JD
            </Button>
          </div>
        </CardHeader>
        {showFullJD && (
          <CardContent>
            <div className="p-4 bg-muted/30 rounded-lg max-h-80 overflow-y-auto border">
              <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed">
                {document.rawContent}
              </pre>
            </div>
          </CardContent>
        )}
      </Card>

      {/* AI Quality Analysis Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            AI Quality Analysis Results
          </CardTitle>
          <CardDescription>Comprehensive evaluation against industry standards</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Overall Score Highlight */}
          <div className={`flex items-center justify-between p-4 rounded-lg border-2 ${getQualityColor(validation.overallScore)}`}>
            <div className="flex items-center gap-3">
              {getQualityIcon(validation.qualityLevel)}
              <div>
                <h3 className="font-semibold text-lg">{validation.qualityLevel}</h3>
                <p className="text-sm opacity-80">Overall Quality Assessment</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{validation.overallScore}/100</div>
              <Progress value={validation.overallScore} className="w-32 mt-2" />
            </div>
          </div>

          {/* Detailed Breakdown Grid */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Detailed Score Breakdown
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(validation.breakdown).map(([key, score]) => {
                const labels: { [key: string]: { name: string; description: string } } = {
                  jobIdentification: { 
                    name: 'Job Identification', 
                    description: 'Title, department, reporting structure' 
                  },
                  keyResponsibilities: { 
                    name: 'Key Responsibilities', 
                    description: '6-10 clear, actionable duties' 
                  },
                  interactions: { 
                    name: 'Interactions', 
                    description: 'Internal and external stakeholders' 
                  },
                  majorDecisions: { 
                    name: 'Major Decisions', 
                    description: 'Decision authority and scope' 
                  },
                  challenges: { 
                    name: 'Challenges', 
                    description: 'Key problems and obstacles' 
                  },
                  skillsRequired: { 
                    name: 'Skills Required', 
                    description: 'Technical and soft skills' 
                  }
                }
                
                const item = labels[key]
                if (!item) return null
                
                return (
                  <Card key={key} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-sm">{item.name}</h5>
                      <span className={`text-sm font-semibold px-2 py-1 rounded ${
                        score >= 80 ? 'bg-green-100 text-green-700' :
                        score >= 60 ? 'bg-blue-100 text-blue-700' :
                        score >= 40 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {score}/100
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{item.description}</p>
                    <Progress value={score} className="h-2" />
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Issues and Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {validation.missingElements.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2 text-red-600">
                    <XCircle className="h-4 w-4" />
                    Missing Critical Elements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {validation.missingElements.map((element, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                        <span>{element}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {validation.recommendations.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2 text-blue-600">
                    <MessageSquare className="h-4 w-4" />
                    AI Improvement Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {validation.recommendations.slice(0, 5).map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                    {validation.recommendations.length > 5 && (
                      <li className="text-xs text-muted-foreground ml-4">
                        +{validation.recommendations.length - 5} more suggestions available
                      </li>
                    )}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Accuracy Warning */}
          {accuracyWarning && (
            <Alert variant={accuracyWarning.color as any}>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Analysis Accuracy Impact:</strong> {accuracyWarning.message}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Decision Actions */}
      {!showEnhancer && (
        <Card>
          <CardHeader>
            <CardTitle>How would you like to proceed?</CardTitle>
            <CardDescription>
              Choose the best approach for this job description based on the AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Use As-Is Option */}
              <Card className="hover:shadow-md transition-all cursor-pointer hover:border-green-300" 
                    onClick={() => !isProcessing && handleDecision('use')}>
                <CardContent className="p-6 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-600" />
                  <h3 className="font-semibold mb-2">Use As-Is</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Proceed with current JD for analysis
                  </p>
                  {accuracyWarning && (
                    <Badge 
                      variant={accuracyWarning.level === 'high' ? 'destructive' : 
                              accuracyWarning.level === 'medium' ? 'secondary' : 'outline'} 
                      className="text-xs"
                    >
                      {accuracyWarning.level === 'high' ? 'Reduced Accuracy' : 
                       accuracyWarning.level === 'medium' ? 'Moderate Impact' : 'Minor Impact'}
                    </Badge>
                  )}
                  <div className="mt-3 text-xs text-green-600 font-medium">
                    ✓ Fastest option
                  </div>
                </CardContent>
              </Card>

              {/* Enhance JD Option */}
              <Card className="hover:shadow-md transition-all cursor-pointer hover:border-blue-300"
                    onClick={() => !isProcessing && setShowEnhancer(true)}>
                <CardContent className="p-6 text-center">
                  <Edit className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h3 className="font-semibold mb-2">Enhance JD</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Improve JD quality before analysis
                  </p>
                  <Badge variant="default" className="text-xs mb-2">
                    Better Accuracy
                  </Badge>
                  <div className="mt-3 text-xs text-blue-600 font-medium">
                    ✓ Recommended for scores &lt;70
                  </div>
                </CardContent>
              </Card>

              {/* Skip JD Option */}
              <Card className="hover:shadow-md transition-all cursor-pointer hover:border-gray-300"
                    onClick={() => !isProcessing && handleDecision('skip')}>
                <CardContent className="p-6 text-center">
                  <XCircle className="h-12 w-12 mx-auto mb-4 text-gray-600" />
                  <h3 className="font-semibold mb-2">Skip JD</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Exclude from analysis entirely
                  </p>
                  <Badge variant="outline" className="text-xs mb-2">
                    Not Analyzed
                  </Badge>
                  <div className="mt-3 text-xs text-gray-600 font-medium">
                    ✓ For very poor quality JDs
                  </div>
                </CardContent>
              </Card>
            </div>

            {isProcessing && (
              <div className="mt-4 text-center">
                <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Processing your decision...</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* JD Enhancement Interface */}
      {showEnhancer && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Enhance Job Description
            </CardTitle>
            <CardDescription>
              Edit the JD based on AI recommendations. The enhanced version will be re-analyzed for better accuracy.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* AI Suggestions Box */}
            {validation.recommendations.length > 0 && (
              <Card className="bg-blue-50/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2 text-blue-700">
                    <MessageSquare className="h-4 w-4" />
                    Quick AI Suggestions to Implement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 text-sm">
                    {validation.recommendations.slice(0, 3).map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                        <span className="text-blue-700">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
            
            {/* Text Editor */}
            <div className="space-y-3">
              <label className="block text-sm font-medium">
                Enhanced Job Description
                <span className="text-red-500 ml-1">*</span>
              </label>
              <Textarea
                value={enhancedJD}
                onChange={(e) => setEnhancedJD(e.target.value)}
                className="min-h-96 font-mono text-sm leading-relaxed"
                placeholder="Edit the job description here to improve its quality..."
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{enhancedJD.split(/\s+/).length} words</span>
                <span>Changes will trigger re-analysis</span>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={() => setShowEnhancer(false)}
                disabled={isProcessing}
              >
                Cancel Enhancement
              </Button>
              
              <div className="flex items-center gap-3">
                <Button 
                  variant="outline"
                  onClick={() => handleDecision('use')}
                  disabled={isProcessing}
                >
                  Use Original Instead
                </Button>
                <Button 
                  onClick={() => handleDecision('enhance', enhancedJD)}
                  disabled={!enhancedJD.trim() || enhancedJD === document.rawContent || isProcessing}
                  className="flex items-center gap-2"
                >
                  <ArrowRight className="h-4 w-4" />
                  Use Enhanced JD
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}