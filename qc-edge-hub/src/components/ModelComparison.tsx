import React from 'react';

interface ComparisonResult {
  label: string;
  confidence: number;
}

interface ModelComparisonProps {
  sampleImage: string;
  preTrainedResults: ComparisonResult[];
  fineTunedResults: ComparisonResult[];
  leftLabel?: string;
  rightLabel?: string;
  title?: string;
  leftBarColor?: 'green' | 'orange' | 'blue';
  rightBarColor?: 'green' | 'orange' | 'blue';
  rightBadgeLabel?: string;
  onImageChange?: (imageUrl: string) => void;
  allowImageUpload?: boolean;
}

export function ModelComparison({
  sampleImage,
  preTrainedResults,
  fineTunedResults,
  leftLabel = 'Pre-trained Model Results',
  rightLabel = 'Fine-tuned Model Results',
  title = 'Model Comparison: Pre-trained vs Fine-tuned',
  leftBarColor = 'blue',
  rightBarColor = 'green',
  rightBadgeLabel = 'Optimized',
  onImageChange,
  allowImageUpload = false,
}: ModelComparisonProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/') && onImageChange) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        onImageChange(imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  // Map color names to Tailwind classes
  const getBarColorClass = (color: 'green' | 'orange' | 'blue') => {
    switch (color) {
      case 'green':
        return 'bg-green-500';
      case 'orange':
        return 'bg-orange-500';
      case 'blue':
        return 'bg-blue-500';
    }
  };

  const getTextColorClass = (color: 'green' | 'orange' | 'blue') => {
    switch (color) {
      case 'green':
        return 'text-green-400';
      case 'orange':
        return 'text-orange-400';
      case 'blue':
        return 'text-blue-400';
    }
  };

  const getBorderColorClass = (color: 'green' | 'orange' | 'blue') => {
    switch (color) {
      case 'green':
        return 'border-green-700/50';
      case 'orange':
        return 'border-orange-700/50';
      case 'blue':
        return 'border-blue-700/50';
    }
  };
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
      <div className="mb-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
          <h3 className="text-lg font-medium text-gray-200">
            {title}
          </h3>
          <h4 className="text-sm font-medium text-gray-300">
            {leftLabel}
          </h4>
          <h4 className="text-sm font-medium text-gray-300">
            {rightLabel}
            <span className={`ml-2 text-xs bg-${rightBarColor === 'green' ? 'green' : rightBarColor === 'orange' ? 'orange' : 'blue'}-500/20 ${getTextColorClass(rightBarColor)} px-2 py-1 rounded`}>
              {rightBadgeLabel}
            </span>
          </h4>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sample Image */}
        <div className="flex flex-col">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 flex items-center justify-center h-64">
            <img
              src={sampleImage}
              alt="Test sample"
              className="max-w-full max-h-full object-contain rounded"
            />
          </div>
          {allowImageUpload && onImageChange && (
            <div className="mt-3">
              <button
                onClick={handleUploadClick}
                className="w-full px-3 py-2 text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Upload Image
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          )}
        </div>

        {/* Left Results */}
        <div className="flex flex-col">
          <div className={`bg-gray-800 border ${getBorderColorClass(leftBarColor)} rounded-lg p-4 space-y-3`}>
            {preTrainedResults.map((result, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-300">{result.label}</span>
                  <span className={`text-sm font-medium ${getTextColorClass(leftBarColor)}`}>
                    {(result.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`${getBarColorClass(leftBarColor)} h-2 rounded-full transition-all`}
                    style={{ width: `${result.confidence * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Results */}
        <div className="flex flex-col">
          <div className={`bg-gray-800 border ${getBorderColorClass(rightBarColor)} rounded-lg p-4 space-y-3`}>
            {fineTunedResults.map((result, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-300 font-medium">{result.label}</span>
                  <span className={`text-sm font-medium ${getTextColorClass(rightBarColor)}`}>
                    {(result.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`${getBarColorClass(rightBarColor)} h-2 rounded-full transition-all`}
                    style={{ width: `${result.confidence * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
