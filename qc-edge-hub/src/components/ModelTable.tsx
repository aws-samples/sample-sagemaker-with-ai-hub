import type { Model } from '../types';
import { Badge } from './Badge';

interface ModelTableProps {
  models: Model[];
  selectedModel: Model | null;
  onSelect: (model: Model) => void;
}

export function ModelTable({ models, selectedModel, onSelect }: ModelTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm w-12">
              {/* Radio button column */}
            </th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">
              Model Name
            </th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">
              Model Type
            </th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">
              Creator
            </th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">
              Profile Status
            </th>
          </tr>
        </thead>
        <tbody>
          {models.map((model) => (
            <tr
              key={model.id}
              className={`border-b border-gray-800 hover:bg-gray-800/50 transition-colors ${
                selectedModel?.id === model.id ? 'bg-gray-800/70' : ''
              }`}
            >
              <td className="py-3 px-4">
                <label className="flex items-center justify-center cursor-pointer">
                  <input
                    type="radio"
                    name="model-selection"
                    checked={selectedModel?.id === model.id}
                    onChange={() => onSelect(model)}
                    className="sr-only peer"
                    aria-label={`Select ${model.name}`}
                  />
                  <div className="w-5 h-5 rounded-full border-2 border-gray-600 peer-checked:border-orange-500 peer-checked:bg-orange-500 peer-focus:ring-2 peer-focus:ring-orange-500 peer-focus:ring-offset-2 peer-focus:ring-offset-gray-900 transition-all"></div>
                </label>
              </td>
              <td className="py-3 px-4">
                {model.url ? (
                  <a
                    href={model.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors inline-flex items-center gap-1"
                  >
                    {model.name}
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                ) : (
                  <span className="text-gray-300">{model.name}</span>
                )}
              </td>
              <td className="py-3 px-4 text-gray-300">{model.type}</td>
              <td className="py-3 px-4 text-gray-300">{model.creator}</td>
              <td className="py-3 px-4">
                {model.profileStatus ? (
                  <Badge variant="info" size="sm">
                    {model.profileStatus}
                  </Badge>
                ) : (
                  <span className="text-gray-500">--</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {models.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No models found
        </div>
      )}
    </div>
  );
}
