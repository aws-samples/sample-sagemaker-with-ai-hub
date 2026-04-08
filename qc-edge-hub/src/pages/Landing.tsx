import { Button } from '../components';
import { useWorkflow } from '../contexts/WorkflowContext';

export function Landing() {
  const { setCurrentStep } = useWorkflow();

  const handleGetStarted = () => {
    // Navigate to the first step of the workflow
    setCurrentStep('select-model');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-gray-800">
      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 text-center">
        {/* Title */}
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-wide">
          Amazon SageMaker to Edge <br /> Deployment Demo
        </h1>
        
        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto">
          Fine-tune, optimize, and deploy AI models for edge devices
        </p>

        {/* Get Started Button */}
        <Button 
          onClick={handleGetStarted}
          size="lg"
          className="px-12 py-4 text-lg"
        >
          Get Started
        </Button>

        {/* Logos Section */}
        <div className="mt-20 flex flex-col md:flex-row items-center justify-center gap-12 md:gap-16">
          {/* Powered by AWS */}
          <div className="flex flex-col items-center">
            <img 
              src="/PoweredByAWS_vert_RGB_1c_White.svg" 
              alt="Powered by AWS"
              className="h-16 md:h-20 object-contain"
            />
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px h-16 bg-gray-600"></div>
          <div className="md:hidden w-16 h-px bg-gray-600"></div>

          {/* Powered by Qualcomm AI Hub */}
          <div className="flex flex-col items-center">
            <img 
              src="/powered-by-qualcomm-ai-hub.svg" 
              alt="Powered by Qualcomm AI Hub"
              className="h-12 md:h-14 object-contain"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 text-center text-gray-500 text-sm">
        <p>This is a demonstration application for educational purposes only.</p>
      </div>
    </div>
  );
}
