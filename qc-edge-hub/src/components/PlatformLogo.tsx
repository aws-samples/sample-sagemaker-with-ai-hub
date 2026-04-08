type Platform = 'aws' | 'qualcomm';

interface PlatformLogoProps {
  platform: Platform;
  className?: string;
}

export function PlatformLogo({ platform, className = '' }: PlatformLogoProps) {
  if (platform === 'aws') {
    return (
      <div className={`flex items-center ${className}`}>
        <img
          src="/PoweredByAWS_vert_RGB_1c_White.svg"
          alt="Powered by AWS"
          className="h-12 object-contain"
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center ${className}`}>
      <img
        src="/powered-by-qualcomm-ai-hub.svg"
        alt="Powered by Qualcomm AI Hub"
        className="h-8 object-contain"
      />
    </div>
  );
}
