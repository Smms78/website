'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface CustomProductFormProps {
  formConfig: {
    enabled: boolean;
    title?: string;
    description?: string;
    fields: Array<{
      type: string;
      label: string;
      name: string;
      placeholder?: string;
      required: boolean;
      options?: string[];
    }>;
  };
  onFormDataChange: (data: Record<string, any>) => void;
  onValidationChange?: (isValid: boolean) => void;
}

export default function CustomProductForm({ formConfig, onFormDataChange, onValidationChange }: CustomProductFormProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!formConfig.enabled || !formConfig.fields || formConfig.fields.length === 0) {
    return null;
  }

  const handleFieldChange = (name: string, value: any) => {
    const newData = { ...formData, [name]: value };
    setFormData(newData);
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    onFormDataChange(newData);
    
    // Notify parent about validation status
    if (onValidationChange) {
      const isValid = validateForm(newData);
      onValidationChange(isValid);
    }
  };

  const validateForm = (data: Record<string, any>): boolean => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    formConfig.fields.forEach(field => {
      if (field.required) {
        const value = data[field.name];
        if (value === undefined || value === null || value === '' || value === false) {
          newErrors[field.name] = `${field.label} الزامی است`;
          isValid = false;
        }
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const renderField = (field: any, index: number) => {
    switch (field.type) {
      case 'textarea':
        return (
          <div key={index}>
            <Label htmlFor={field.name}>
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
            <Textarea
              id={field.name}
              value={formData[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder || ''}
              required={field.required}
              rows={3}
              className={errors[field.name] ? 'border-red-500' : ''}
            />
            {errors[field.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
            )}
          </div>
        );

      case 'select':
        return (
          <div key={index}>
            <Label htmlFor={field.name}>
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
            <Select
              value={formData[field.name] || ''}
              onValueChange={(value) => handleFieldChange(field.name, value)}
              required={field.required}
            >
              <SelectTrigger id={field.name} className={errors[field.name] ? 'border-red-500' : ''}>
                <SelectValue placeholder={field.placeholder || 'انتخاب کنید'} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.filter((opt: string) => opt && opt.trim() !== '').map((option: string, idx: number) => (
                  <SelectItem key={idx} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors[field.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
            )}
          </div>
        );

      case 'checkbox':
        return (
          <div key={index} className="flex items-center space-x-2">
            <Checkbox
              id={field.name}
              checked={formData[field.name] || false}
              onCheckedChange={(checked) => handleFieldChange(field.name, checked)}
              required={field.required}
            />
            <Label htmlFor={field.name} className="cursor-pointer">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
          </div>
        );

      case 'number':
        return (
          <div key={index}>
            <Label htmlFor={field.name}>
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={field.name}
              type="number"
              value={formData[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder || ''}
              required={field.required}
              className={errors[field.name] ? 'border-red-500' : ''}
            />
            {errors[field.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
            )}
          </div>
        );

      case 'email':
        return (
          <div key={index}>
            <Label htmlFor={field.name}>
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={field.name}
              type="email"
              value={formData[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder || ''}
              required={field.required}
              className={errors[field.name] ? 'border-red-500' : ''}
            />
            {errors[field.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
            )}
          </div>
        );

      case 'password':
        return (
          <div key={index}>
            <Label htmlFor={field.name}>
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={field.name}
              type="password"
              value={formData[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder || ''}
              required={field.required}
              className={errors[field.name] ? 'border-red-500' : ''}
            />
            {errors[field.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
            )}
          </div>
        );

      case 'file':
        return (
          <div key={index}>
            <Label htmlFor={field.name}>
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={field.name}
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                handleFieldChange(field.name, file ? file.name : '');
              }}
              required={field.required}
              className={errors[field.name] ? 'border-red-500' : ''}
            />
            {errors[field.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
            )}
          </div>
        );

      case 'text':
      default:
        return (
          <div key={index}>
            <Label htmlFor={field.name}>
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={field.name}
              type="text"
              value={formData[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder || ''}
              required={field.required}
              className={errors[field.name] ? 'border-red-500' : ''}
            />
            {errors[field.name] && (
              <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
            )}
          </div>
        );
    }
  };

  return (
    <div className="space-y-4 p-4 border-2 border-primary/20 rounded-xl bg-gradient-to-br from-primary/5 to-transparent">
      {formConfig.title && (
        <h3 className="text-lg font-bold text-gray-900">{formConfig.title}</h3>
      )}
      {formConfig.description && (
        <p className="text-sm text-gray-600">{formConfig.description}</p>
      )}
      <div className="space-y-3">
        {formConfig.fields.map((field, index) => renderField(field, index))}
      </div>
    </div>
  );
}

