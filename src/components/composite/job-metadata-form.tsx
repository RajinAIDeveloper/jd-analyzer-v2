"use client"

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { JobMetadata } from '@/types'
import { DollarSign, Users, FileText, Info } from 'lucide-react'

interface JobMetadataFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (metadata: JobMetadata) => void
  jobTitle: string
  fileName: string
}

export function JobMetadataForm({
  isOpen,
  onClose,
  onSubmit,
  jobTitle,
  fileName
}: JobMetadataFormProps) {
  const [formData, setFormData] = useState<JobMetadata>({
    salary: {
      amount: 0,
      isAverage: false,
      currency: 'USD'
    },
    headcount: 1,
    additionalWorkScope: ''
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {}

    // Validation
    if (!formData.salary.amount || formData.salary.amount <= 0) {
      newErrors.salary = 'Salary must be greater than 0'
    }
    if (!formData.headcount || formData.headcount < 1) {
      newErrors.headcount = 'Headcount must be at least 1'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit(formData)
    onClose()
    
    // Reset form
    setFormData({
      salary: { amount: 0, isAverage: false, currency: 'USD' },
      headcount: 1,
      additionalWorkScope: ''
    })
    setErrors({})
  }

  const handleSkip = () => {
    // Submit with default/empty values
    onSubmit({
      salary: { amount: 0, isAverage: false, currency: 'USD' },
      headcount: 1,
      additionalWorkScope: ''
    })
    onClose()
  }

  const currencies = [
    { value: 'USD', label: 'USD ($)' },
    { value: 'EUR', label: 'EUR (€)' },
    { value: 'GBP', label: 'GBP (£)' },
    { value: 'CAD', label: 'CAD ($)' },
    { value: 'AUD', label: 'AUD ($)' },
    { value: 'JPY', label: 'JPY (¥)' },
    { value: 'INR', label: 'INR (₹)' },
    { value: 'BDT', label: 'BDT (৳)' }
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Job Information Required
          </DialogTitle>
          <DialogDescription>
            Please provide additional information about this job description for more accurate analysis.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Job Info Display */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Job Description</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-sm text-muted-foreground">
                <div><strong>Title:</strong> {jobTitle || 'Not specified'}</div>
                <div><strong>File:</strong> {fileName}</div>
              </div>
            </CardContent>
          </Card>

          {/* Salary Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <DollarSign className="h-4 w-4" />
                Salary Information
              </CardTitle>
              <CardDescription>
                Enter the annual salary for this position
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salary">Annual Salary</Label>
                  <Input
                    id="salary"
                    type="number"
                    placeholder="e.g., 75000"
                    value={formData.salary.amount || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({
                      ...prev,
                      salary: {
                        ...prev.salary,
                        amount: parseInt(e.target.value) || 0
                      }
                    }))}
                    className={errors.salary ? 'border-red-500' : ''}
                  />
                  {errors.salary && (
                    <p className="text-sm text-red-500">{errors.salary}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={formData.salary.currency}
                    onValueChange={(value: string) => setFormData(prev => ({
                      ...prev,
                      salary: { ...prev.salary, currency: value }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map(curr => (
                        <SelectItem key={curr.value} value={curr.value}>
                          {curr.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is-average"
                  checked={formData.salary.isAverage}
                  onCheckedChange={(checked: boolean) => setFormData(prev => ({
                    ...prev,
                    salary: { ...prev.salary, isAverage: checked }
                  }))}
                />
                <Label htmlFor="is-average" className="text-sm">
                  This is an average salary (multiple people in this role)
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Headcount */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4" />
                Team Size
              </CardTitle>
              <CardDescription>
                How many people are in this role?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="headcount">Number of People</Label>
                <Input
                  id="headcount"
                  type="number"
                  min="1"
                  placeholder="e.g., 3"
                  value={formData.headcount || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({
                    ...prev,
                    headcount: parseInt(e.target.value) || 1
                  }))}
                  className={errors.headcount ? 'border-red-500' : ''}
                />
                {errors.headcount && (
                  <p className="text-sm text-red-500">{errors.headcount}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Additional Work Scope */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-4 w-4" />
                Additional Work Scope
              </CardTitle>
              <CardDescription>
                Any additional responsibilities or work not covered in the job description (optional)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="e.g., Also handles customer escalations during peak hours, assists with onboarding new team members..."
                value={formData.additionalWorkScope || ''}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({
                  ...prev,
                  additionalWorkScope: e.target.value
                }))}
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={handleSkip}>
              Skip (Use Defaults)
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSubmit}>
                Continue Analysis
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}