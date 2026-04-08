import type { Model } from '../../types';

interface ModelHeaderProps {
  model: Model;
}

/**
 * ModelHeader displays selected model information consistently across workflow pages
 */
export function ModelHeader({ model }: ModelHeaderProps) {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 mb-6">
      <div className="flex items-center gap-8 flex-wrap">
        {/* Model Name */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Model Name:
          </label>
          <p className="text-base font-semibold text-white">
            {model.name}
          </p>
        </div>

        {/* Model Type */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Model Type:
          </label>
          <p className="text-sm text-gray-200">{model.type}</p>
        </div>

        {/* Creator */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Creator:
          </label>
          <p className="text-sm text-gray-200">{model.creator}</p>
        </div>

        {/* Profile Status Badge */}
        {model.profileStatus && (
          <div className="ml-auto">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-cyan-900/50 text-cyan-400 border border-cyan-700">
              {model.profileStatus}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
