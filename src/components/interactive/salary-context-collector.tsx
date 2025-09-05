"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  DollarSign, 
  Users, 
  ArrowRight, 
  ArrowLeft, 
  Info, 
  Building, 
  Target,
  AlertTriangle,
  CheckCircle,
  Plus,
  X
} from 'lucide-react'
import { ParsedDocument, SalaryInputData, ContextualInput } from '@/types'

interface SalaryContextCollectorProps {
  documents: ParsedDocument[]
  onComplete: (salaryData: SalaryInputData[], contextData: ContextualInput) => void
  onBack: () => void
  isProcessing?: boolean
}

export function SalaryContextCollector({ 
  documents, 
  onComplete, 
  onBack, 
  isProcessing = false 
}: SalaryContextCollectorProps) {
  const [currentStep, setCurrentStep] = useState<'salary' | 'context'>('salary')
  const [salaryData, setSalaryData] = useState<SalaryInputData[]>(
    documents.map(doc => ({
      jdId: doc.id,
      salary: 0,
      headcount: 1,
      currency: 'BDT',
      isAverage: false,
      additionalWorkScope: ''
    }))
  )
  
  const [contextData, setContextData] = useState<ContextualInput>({
    organizationContext: {
      industry: '',
      size: 'Medium',
      structure: 'Hierarchical',
      culture: []
    },
    evaluationContext: {
      benchmarkRoles: [],
      specificFactors: [],
      priorityAreas: []
    },
    customRequirements: ''
  })

  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({})
  const [newCultureItem, setNewCultureItem] = useState('')
  const [newBenchmarkRole, setNewBenchmarkRole] = useState('')
  const [newSpecificFactor, setNewSpecificFactor] = useState('')

  const validateSalaryData = (): boolean => {
    const errors: Record<string, string[]> = {}
    
    salaryData.forEach((data, index) => {
      const document = documents[index]
      const fieldErrors: string[] = []
      
      if (data.salary <= 0) {
        fieldErrors.push('Salary must be greater than 0')
      }
      
      if (data.headcount <= 0) {
        fieldErrors.push('Headcount must be at least 1')
      }
      
      if (data.headcount > 1 && !data.isAverage) {
        fieldErrors.push('Mark as average salary when headcount > 1')
      }
      
      if (fieldErrors.length > 0) {
        errors[document.id] = fieldErrors
      }
    })
    
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const updateSalaryData = (index: number, field: keyof SalaryInputData, value: any) => {
    setSalaryData(prev => prev.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    ))
  }

  const formatSalary = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const addCultureItem = () => {
    if (newCultureItem.trim()) {
      setContextData(prev => ({
        ...prev,
        organizationContext: {
          ...prev.organizationContext,
          culture: [...prev.organizationContext.culture, newCultureItem.trim()]
        }
      }))
      setNewCultureItem('')
    }
  }

  const removeCultureItem = (index: number) => {
    setContextData(prev => ({
      ...prev,
      organizationContext: {
        ...prev.organizationContext,
        culture: prev.organizationContext.culture.filter((_, i) => i !== index)
      }
    }))
  }

  const addBenchmarkRole = () => {
    if (newBenchmarkRole.trim()) {
      setContextData(prev => ({
        ...prev,
        evaluationContext: {
          ...prev.evaluationContext,
          benchmarkRoles: [...(prev.evaluationContext.benchmarkRoles || []), newBenchmarkRole.trim()]
        }
      }))
      setNewBenchmarkRole('')
    }
  }

  const addSpecificFactor = () => {
    if (newSpecificFactor.trim()) {
      setContextData(prev => ({
        ...prev,
        evaluationContext: {
          ...prev.evaluationContext,
          specificFactors: [...(prev.evaluationContext.specificFactors || []), newSpecificFactor.trim()]
        }
      }))
      setNewSpecificFactor('')
    }
  }

  const handleNext = () => {
    if (currentStep === 'salary') {
      if (validateSalaryData()) {
        setCurrentStep('context')
      }
    } else {
      onComplete(salaryData, contextData)
    }
  }

  const calculateTotalCost = (): number => {
    return salaryData.reduce((total, data) => total + (data.salary * data.headcount), 0)
  }

  const renderSalaryStep = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Salary & Headcount Information</h2>
          <p className="text-muted-foreground">Required for accurate cost analysis and recommendations</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">Step 3 of 8</div>
          <Progress value={37.5} className="w-32 mt-1" />
        </div>
      </div>

      {/* Cost Summary */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Total Annual Cost</h3>
                <p className="text-sm text-muted-foreground">
                  {salaryData.reduce((sum, data) => sum + data.headcount, 0)} positions across {documents.length} roles
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-green-700">
                {formatSalary(calculateTotalCost(), 'USD')}
              </div>
              <div className="text-sm text-muted-foreground">
                Avg: {formatSalary(calculateTotalCost() / Math.max(1, salaryData.reduce((sum, data) => sum + data.headcount, 0)), 'USD')}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Salary Input Forms */}
      <div className="space-y-4">
        {documents.map((document, index) => {
          const data = salaryData[index]
          const errors = validationErrors[document.id] || []
          
          return (
            <Card key={document.id} className={errors.length > 0 ? 'border-red-200' : ''}>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {document.sections.jobTitle || document.fileName}
                    </CardTitle>
                    {document.sections.department && (
                      <CardDescription>{document.sections.department}</CardDescription>
                    )}
                  </div>
                  <Badge variant={data.salary > 0 ? 'default' : 'outline'}>
                    {data.salary > 0 ? 'Complete' : 'Pending'}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {errors.length > 0 && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <ul className="list-disc list-inside">
                        {errors.map((error, idx) => (
                          <li key={idx}>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Salary Input */}
                  <div className="md:col-span-2">
                    <Label htmlFor={`salary-${index}`}>
                      Annual Salary <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex gap-2 mt-1">
                      <Select 
                        value={data.currency} 
                        onValueChange={(value) => updateSalaryData(index, 'currency', value)}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BDT">BDT</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                          <SelectItem value="CAD">CAD</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        id={`salary-${index}`}
                        type="number"
                        value={data.salary || ''}
                        onChange={(e) => updateSalaryData(index, 'salary', parseInt(e.target.value) || 0)}
                        placeholder="e.g., 75000"
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {data.isAverage ? 'Average salary for this role' : 'Exact salary amount'}
                    </p>
                  </div>

                  {/* Headcount */}
                  <div>
                    <Label htmlFor={`headcount-${index}`}>
                      Headcount <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id={`headcount-${index}`}
                      type="number"
                      min="1"
                      value={data.headcount || ''}
                      onChange={(e) => {
                        const count = parseInt(e.target.value) || 1
                        updateSalaryData(index, 'headcount', count)
                        // Auto-set isAverage if multiple people
                        if (count > 1 && !data.isAverage) {
                          updateSalaryData(index, 'isAverage', true)
                        }
                      }}
                      placeholder="1"
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Number of people in this role
                    </p>
                  </div>

                  {/* Salary Type Toggle */}
                  <div>
                    <Label>Salary Type</Label>
                    <Select 
                      value={data.isAverage ? 'average' : 'exact'}
                      onValueChange={(value) => updateSalaryData(index, 'isAverage', value === 'average')}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="exact">Exact Amount</SelectItem>
                        <SelectItem value="average">Average Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Additional Work Scope */}
                <div>
                  <Label htmlFor={`scope-${index}`}>
                    Additional Work Scope (Optional)
                  </Label>
                  <Textarea
                    id={`scope-${index}`}
                    value={data.additionalWorkScope || ''}
                    onChange={(e) => updateSalaryData(index, 'additionalWorkScope', e.target.value)}
                    placeholder="Any work performed beyond the JD responsibilities..."
                    className="mt-1 min-h-16"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This helps improve work categorization accuracy
                  </p>
                </div>

                {/* Cost Summary for this role */}
                <div className="bg-muted/30 p-3 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Total Cost for {data.headcount} {data.headcount === 1 ? 'person' : 'people'}:
                    </span>
                    <span className="font-semibold">
                      {formatSalary(data.salary * data.headcount, data.currency)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 border-t">
        <Button variant="outline" onClick={onBack} disabled={isProcessing}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Quality Review
        </Button>
        
        <Button 
          onClick={handleNext} 
          disabled={isProcessing || Object.keys(validationErrors).length > 0}
        >
          Continue to Context
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  )

  const renderContextStep = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Organizational Context</h2>
          <p className="text-muted-foreground">Help us understand your organization for better analysis</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">Step 4 of 8</div>
          <Progress value={50} className="w-32 mt-1" />
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          This information helps improve the accuracy of Hay and Mercer evaluations. All fields are optional but recommended.
        </AlertDescription>
      </Alert>

      {/* Organization Context */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Organization Profile
          </CardTitle>
          <CardDescription>Basic information about your organization</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="industry">Industry</Label>
              <Input
                id="industry"
                value={contextData.organizationContext.industry}
                onChange={(e) => setContextData(prev => ({
                  ...prev,
                  organizationContext: { ...prev.organizationContext, industry: e.target.value }
                }))}
                placeholder="e.g., Technology, Healthcare, Finance"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="org-size">Organization Size</Label>
              <Select 
                value={contextData.organizationContext.size}
                onValueChange={(value: any) => setContextData(prev => ({
                  ...prev,
                  organizationContext: { ...prev.organizationContext, size: value }
                }))}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Small">Small (1-50 employees)</SelectItem>
                  <SelectItem value="Medium">Medium (51-500 employees)</SelectItem>
                  <SelectItem value="Large">Large (501-5000 employees)</SelectItem>
                  <SelectItem value="Enterprise">Enterprise (5000+ employees)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="structure">Organizational Structure</Label>
            <Select 
              value={contextData.organizationContext.structure}
              onValueChange={(value: any) => setContextData(prev => ({
                ...prev,
                organizationContext: { ...prev.organizationContext, structure: value }
              }))}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Flat">Flat (Few hierarchical levels)</SelectItem>
                <SelectItem value="Hierarchical">Hierarchical (Traditional top-down)</SelectItem>
                <SelectItem value="Matrix">Matrix (Multiple reporting relationships)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Culture Tags */}
          <div>
            <Label>Organizational Culture</Label>
            <div className="flex flex-wrap gap-2 mt-2 mb-3">
              {contextData.organizationContext.culture.map((item, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {item}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeCultureItem(index)}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newCultureItem}
                onChange={(e) => setNewCultureItem(e.target.value)}
                placeholder="e.g., Innovation-focused, Results-driven, Collaborative"
                onKeyPress={(e) => e.key === 'Enter' && addCultureItem()}
              />
              <Button type="button" variant="outline" size="sm" onClick={addCultureItem}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Evaluation Context */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Evaluation Context
          </CardTitle>
          <CardDescription>Specific factors to enhance job evaluation accuracy</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Benchmark Roles */}
          <div>
            <Label>Benchmark Roles (Optional)</Label>
            <p className="text-xs text-muted-foreground mb-2">
              Similar roles in your organization or industry for comparison
            </p>
            <div className="flex flex-wrap gap-2 mt-2 mb-3">
              {contextData.evaluationContext.benchmarkRoles?.map((role, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-1">
                  {role}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => setContextData(prev => ({
                      ...prev,
                      evaluationContext: {
                        ...prev.evaluationContext,
                        benchmarkRoles: prev.evaluationContext.benchmarkRoles?.filter((_, i) => i !== index)
                      }
                    }))}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newBenchmarkRole}
                onChange={(e) => setNewBenchmarkRole(e.target.value)}
                placeholder="e.g., Senior Software Engineer, Product Manager"
                onKeyPress={(e) => e.key === 'Enter' && addBenchmarkRole()}
              />
              <Button type="button" variant="outline" size="sm" onClick={addBenchmarkRole}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Specific Factors */}
          <div>
            <Label>Specific Evaluation Factors (Optional)</Label>
            <p className="text-xs text-muted-foreground mb-2">
              Special factors to consider during evaluation
            </p>
            <div className="flex flex-wrap gap-2 mt-2 mb-3">
              {contextData.evaluationContext.specificFactors?.map((factor, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-1">
                  {factor}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => setContextData(prev => ({
                      ...prev,
                      evaluationContext: {
                        ...prev.evaluationContext,
                        specificFactors: prev.evaluationContext.specificFactors?.filter((_, i) => i !== index)
                      }
                    }))}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSpecificFactor}
                onChange={(e) => setNewSpecificFactor(e.target.value)}
                placeholder="e.g., High regulatory compliance, Remote work complexity"
                onKeyPress={(e) => e.key === 'Enter' && addSpecificFactor()}
              />
              <Button type="button" variant="outline" size="sm" onClick={addSpecificFactor}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Custom Requirements */}
          <div>
            <Label htmlFor="custom-requirements">Additional Requirements (Optional)</Label>
            <Textarea
              id="custom-requirements"
              value={contextData.customRequirements || ''}
              onChange={(e) => setContextData(prev => ({
                ...prev,
                customRequirements: e.target.value
              }))}
              placeholder="Any other specific requirements or context for the evaluation..."
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 border-t">
        <Button variant="outline" onClick={() => setCurrentStep('salary')} disabled={isProcessing}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Salary
        </Button>
        
        <Button onClick={handleNext} disabled={isProcessing}>
          {isProcessing ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
              Processing...
            </>
          ) : (
            <>
              Start Analysis
              <ArrowRight className="h-4 w-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto py-6">
      {currentStep === 'salary' ? renderSalaryStep() : renderContextStep()}
    </div>
  )
}