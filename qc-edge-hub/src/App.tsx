import { AppLayout } from './components';
import { ModelProvider } from './contexts/ModelContext';
import { WorkflowProvider, useWorkflow } from './contexts/WorkflowContext';
import { ConfigProvider } from './contexts/ConfigContext';
import { JobProvider } from './contexts/JobContext';
import {
  Landing,
  SelectModel,
  DiscoverDataset,
  FineTune,
  Validation,
  Compile,
  Profile,
  Inference,
  Download,
} from './pages';

function AppContent() {
  const { currentStep } = useWorkflow();

  // Render the appropriate page based on the current workflow step
  const renderPage = () => {
    switch (currentStep) {
      case 'landing':
        return <Landing />;
      case 'select-model':
        return <SelectModel />;
      case 'discover-dataset':
        return <DiscoverDataset />;
      case 'fine-tune':
        return <FineTune />;
      case 'validation':
        return <Validation />;
      case 'compile':
        return <Compile />;
      case 'profile':
        return <Profile />;
      case 'inference':
        return <Inference />;
      case 'download':
        return <Download />;
      default:
        return <Landing />;
    }
  };

  // Don't show AppLayout for landing page
  if (currentStep === 'landing' || !currentStep) {
    return renderPage();
  }

  return <AppLayout>{renderPage()}</AppLayout>;
}

function App() {
  return (
    <ModelProvider>
      <WorkflowProvider>
        <ConfigProvider>
          <JobProvider>
            <AppContent />
          </JobProvider>
        </ConfigProvider>
      </WorkflowProvider>
    </ModelProvider>
  );
}

export default App;
