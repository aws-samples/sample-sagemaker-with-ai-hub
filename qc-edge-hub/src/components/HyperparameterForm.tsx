import React from 'react';
import type { Parameter } from '../types';
import { Input } from './Input';
import { Select } from './Select';

interface HyperparameterFormProps {
  parameters: Parameter[];
  onChange: (params: Parameter[]) => void;
}

export function HyperparameterForm({
  parameters,
  onChange,
}: HyperparameterFormProps) {
  const [inputValues, setInputValues] = React.useState<Record<string, string>>({});

  const handleValueChange = (index: number, newValue: string | number) => {
    const updatedParams = [...parameters];
    updatedParams[index] = {
      ...updatedParams[index],
      value: newValue,
    };
    onChange(updatedParams);
  };

  const validateValue = (param: Parameter, value: string | number): boolean => {
    if (param.type === 'number') {
      const numValue = typeof value === 'number' ? value : parseFloat(value);
      return !isNaN(numValue);
    }
    if (param.type === 'text') {
      return typeof value === 'string' && value.trim().length > 0;
    }
    if (param.type === 'dropdown') {
      return (
        param.options?.includes(value as string) ?? false
      );
    }
    return true;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {parameters.map((param, index) => (
        <div key={param.name} className="space-y-2">
          <label
            htmlFor={`param-${param.name}`}
            className="block text-sm font-medium text-gray-300"
          >
            {param.name.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </label>

          {param.type === 'text' && (
            <Input
              id={`param-${param.name}`}
              type="text"
              value={param.value as string}
              onChange={(e) => handleValueChange(index, e.target.value)}
              className="w-full"
              aria-label={param.name}
            />
          )}

          {param.type === 'number' && (
            <Input
              id={`param-${param.name}`}
              type="number"
              step="any"
              value={inputValues[param.name] ?? String(param.value)}
              onChange={(e) => {
                const inputValue = e.target.value;
                setInputValues({ ...inputValues, [param.name]: inputValue });
                
                if (inputValue === '') {
                  handleValueChange(index, 0);
                } else {
                  const value = parseFloat(inputValue);
                  if (!isNaN(value)) {
                    handleValueChange(index, value);
                  }
                }
              }}
              className="w-full [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              aria-label={param.name}
              placeholder="Enter number"
            />
          )}

          {param.type === 'dropdown' && param.options && (
            <Select
              id={`param-${param.name}`}
              value={param.value as string}
              onChange={(e) => handleValueChange(index, e.target.value)}
              className="w-full"
              aria-label={param.name}
              options={param.options.map((opt) => ({
                value: opt,
                label: opt,
              }))}
            />
          )}

          <div className="text-xs text-gray-500">
            Current value: {String(param.value)}
          </div>

          {!validateValue(param, param.value) && (
            <div className="text-xs text-red-400">
              Invalid value for {param.name}
            </div>
          )}
        </div>
      ))}

      {parameters.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No parameters to configure
        </div>
      )}
    </div>
  );
}
