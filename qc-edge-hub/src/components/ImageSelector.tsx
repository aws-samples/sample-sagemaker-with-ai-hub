import { useState, useRef } from 'react';
import { Button } from './Button';

interface ImageSelectorProps {
  selectedImage: string | null;
  onImageSelect: (imageUrl: string) => void;
  disabled?: boolean;
}

const SAMPLE_IMAGES = [
  { id: 'sunflowers', url: '/sunflowers_01.png', label: 'Sunflowers' },
  // Add more sample images as needed
];

/**
 * ImageSelector component allows users to select a sample image or upload their own
 */
export function ImageSelector({ selectedImage, onImageSelect, disabled = false }: ImageSelectorProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        setUploadedImage(imageUrl);
        onImageSelect(imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleSampleSelect = (imageUrl: string) => {
    setUploadedImage(null);
    onImageSelect(imageUrl);
  };

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
      <h3 className="text-lg font-medium text-gray-200 mb-4">Test Image</h3>
      
      <div className="flex items-start gap-6">
        {/* Left side: Image preview */}
        <div className="flex-shrink-0">
          {selectedImage ? (
            <div className="w-64 h-64 rounded-lg border border-gray-700 overflow-hidden">
              <img
                src={selectedImage}
                alt="Selected test image"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-64 h-64 rounded-lg border border-gray-700 bg-gray-800 flex items-center justify-center">
              <p className="text-gray-500 text-sm">No image selected</p>
            </div>
          )}
        </div>

        {/* Right side: Selection options */}
        <div className="flex-1 space-y-4">
          {/* Sample Images */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Select Sample Image</label>
            <div className="flex gap-3">
              {SAMPLE_IMAGES.map((image) => (
                <button
                  key={image.id}
                  onClick={() => handleSampleSelect(image.url)}
                  disabled={disabled}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage === image.url && !uploadedImage
                      ? 'border-orange-500 ring-2 ring-orange-500/50'
                      : 'border-gray-700 hover:border-gray-600'
                  } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  title={image.label}
                >
                  <img
                    src={image.url}
                    alt={image.label}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Upload Custom Image */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Or Upload Your Own</label>
            <Button
              onClick={handleUploadClick}
              disabled={disabled}
              variant="secondary"
              size="sm"
            >
              <svg
                className="w-4 h-4 mr-2"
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
            </Button>
            {uploadedImage && (
              <p className="text-xs text-green-400 mt-2">✓ Custom image uploaded</p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
