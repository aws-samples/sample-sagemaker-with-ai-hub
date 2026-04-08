import React from 'react';

interface ConfusionMatrixProps {
  title: string;
  accuracy: number;
  matrix: number[][];
  labels: string[];
  colorScheme?: 'blue' | 'green';
}

/**
 * ConfusionMatrix component displays a heatmap visualization of model predictions
 */
export const ConfusionMatrix: React.FC<ConfusionMatrixProps> = ({
  title,
  accuracy,
  matrix,
  labels,
  colorScheme = 'blue',
}) => {
  // Calculate max value for color scaling
  const maxValue = Math.max(...matrix.flat());

  // Get color based on value using specified color scheme
  const getColor = (value: number): string => {
    if (value === 0) {
      // Very light color/almost white for zero values
      return colorScheme === 'green' ? '#f0fdf4' : '#eff6ff';
    }
    
    const intensity = maxValue > 0 ? value / maxValue : 0;
    
    if (colorScheme === 'green') {
      // Green gradient for fine-tuned model
      // Light green: #d1fae5 (209, 250, 229)
      // Dark green: #065f46 (6, 95, 70)
      const lightGreen = { r: 209, g: 250, b: 229 };
      const darkGreen = { r: 6, g: 95, b: 70 };
      
      const r = Math.round(lightGreen.r + (darkGreen.r - lightGreen.r) * intensity);
      const g = Math.round(lightGreen.g + (darkGreen.g - lightGreen.g) * intensity);
      const b = Math.round(lightGreen.b + (darkGreen.b - lightGreen.b) * intensity);
      
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      // Blue gradient for pretrained model
      // Light blue: #dbeafe (219, 234, 254)
      // Dark blue: #1e3a8a (30, 58, 138)
      const lightBlue = { r: 219, g: 234, b: 254 };
      const darkBlue = { r: 30, g: 58, b: 138 };
      
      const r = Math.round(lightBlue.r + (darkBlue.r - lightBlue.r) * intensity);
      const g = Math.round(lightBlue.g + (darkBlue.g - lightBlue.g) * intensity);
      const b = Math.round(lightBlue.b + (darkBlue.b - lightBlue.b) * intensity);
      
      return `rgb(${r}, ${g}, ${b})`;
    }
  };

  // Get text color based on background intensity (white for dark backgrounds, dark for light backgrounds)
  const getTextColor = (value: number): string => {
    if (value === 0) {
      return '#111827'; // Dark text for very light backgrounds
    }
    
    const intensity = maxValue > 0 ? value / maxValue : 0;
    
    // Use white text when intensity is above 0.5 (darker backgrounds)
    return intensity > 0.5 ? '#ffffff' : '#111827';
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      <div className="mb-4">
        <h3 className="text-lg font-medium text-gray-200">{title}</h3>
        <div className="mt-2 text-2xl font-bold text-orange-500">
          {(accuracy * 100).toFixed(1)}%
        </div>
        <div className="text-sm text-gray-400">Accuracy</div>
      </div>

      <div className="flex justify-center">
        {/* Actual label - vertical text on the left, centered with matrix */}
        <div className="flex items-center justify-center" style={{ width: '20px', marginRight: '4px' }}>
          <span
            className="text-xs text-gray-400 font-medium whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            Actual
          </span>
        </div>

        {/* Matrix table with labels */}
        <div className="overflow-x-auto">
          <div className="relative">
            <table style={{ tableLayout: 'fixed', borderCollapse: 'collapse' }}>
              <tbody>
                {matrix.map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    <td className="p-2 text-xs text-gray-400 font-medium text-right" style={{ width: 'auto' }}>
                      {labels[rowIdx]}
                    </td>
                    {row.map((value, colIdx) => (
                      <td
                        key={colIdx}
                        className="text-center border border-gray-700"
                        style={{ 
                          backgroundColor: getColor(value),
                          width: '60px',
                          minWidth: '60px',
                          maxWidth: '60px',
                          height: '60px',
                          minHeight: '60px',
                          maxHeight: '60px',
                          padding: '8px',
                          boxSizing: 'border-box'
                        }}
                      >
                        <span className="text-sm font-medium" style={{ color: getTextColor(value) }}>{value}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className="p-2"></td>
                  {labels.map((label, idx) => (
                    <td 
                      key={idx} 
                      className="p-2 text-xs text-gray-400 font-medium text-center" 
                      style={{ 
                        width: '60px',
                        minWidth: '60px',
                        maxWidth: '60px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {label}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td></td>
                  <td colSpan={labels.length} className="pt-2 text-center">
                    <span className="text-xs text-gray-400 font-medium">Predicted</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
