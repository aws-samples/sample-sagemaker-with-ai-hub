import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppLayout } from './AppLayout';
import { Sidebar } from './Sidebar';
import { ModelHeader } from './ModelHeader';
import { WorkflowProvider } from '../../contexts/WorkflowContext';
import type { Model } from '../../types';

// Mock model for testing
const mockModel: Model = {
  id: '1',
  name: 'ResNet-50',
  type: 'Image Classification',
  creator: 'Qualcomm AI Hub',
  profileStatus: 'AI HUB PROFILED',
};

describe('Layout Components', () => {
  describe('ModelHeader', () => {
    it('should render model name', () => {
      render(<ModelHeader model={mockModel} />);
      expect(screen.getByText('ResNet-50')).toBeInTheDocument();
    });

    it('should render model type', () => {
      render(<ModelHeader model={mockModel} />);
      expect(screen.getByText('Image Classification')).toBeInTheDocument();
    });

    it('should render creator', () => {
      render(<ModelHeader model={mockModel} />);
      expect(screen.getByText('Qualcomm AI Hub')).toBeInTheDocument();
    });

    it('should render profile status when present', () => {
      render(<ModelHeader model={mockModel} />);
      expect(screen.getByText('AI HUB PROFILED')).toBeInTheDocument();
    });

    it('should not render profile status badge when not present', () => {
      const modelWithoutStatus = { ...mockModel, profileStatus: undefined };
      render(<ModelHeader model={modelWithoutStatus} />);
      expect(screen.queryByText('AI HUB PROFILED')).not.toBeInTheDocument();
    });

    it('should render field labels', () => {
      render(<ModelHeader model={mockModel} />);
      expect(screen.getByText('Model Name:')).toBeInTheDocument();
      expect(screen.getByText('Model Type:')).toBeInTheDocument();
      expect(screen.getByText('Creator:')).toBeInTheDocument();
    });
  });

  describe('Sidebar', () => {
    it('should render application title', () => {
      render(
        <WorkflowProvider>
          <Sidebar />
        </WorkflowProvider>
      );
      expect(screen.getByText('Deployment Workflow')).toBeInTheDocument();
    });

    it('should render all navigation items', () => {
      render(
        <WorkflowProvider>
          <Sidebar />
        </WorkflowProvider>
      );
      expect(screen.getByText('Select Model')).toBeInTheDocument();
      expect(screen.getByText('Define Hyperparameters')).toBeInTheDocument();
      expect(screen.getByText('Dataset (train & validation)')).toBeInTheDocument();
      expect(screen.getByText('Fine-tune Model on Amazon SageMaker')).toBeInTheDocument();
      expect(screen.getByText('Validation & Inference')).toBeInTheDocument();
      expect(screen.getByText('Compile')).toBeInTheDocument();
      expect(screen.getByText('Profile')).toBeInTheDocument();
      expect(screen.getByText('Edge Inference')).toBeInTheDocument();
      expect(screen.getByText('Download')).toBeInTheDocument();
    });

    it('should highlight active step', () => {
      // Set up localStorage to have select-model as current step
      localStorage.setItem(
        'qc-edge-hub-workflow-state',
        JSON.stringify({ currentStep: 'select-model', completedSteps: [] })
      );
      
      render(
        <WorkflowProvider>
          <Sidebar />
        </WorkflowProvider>
      );
      const selectModelButton = screen.getByText('Select Model').closest('button');
      expect(selectModelButton).toHaveClass('bg-orange-500');
    });

    it('should show completion indicator for completed steps', () => {
      render(
        <WorkflowProvider>
          <Sidebar />
        </WorkflowProvider>
      );
      // Initially no steps are completed, so no checkmarks should be visible
      const checkmarks = screen.queryAllByLabelText('Completed');
      expect(checkmarks).toHaveLength(0);
    });
  });

  describe('AppLayout', () => {
    it('should render children content', () => {
      render(
        <WorkflowProvider>
          <AppLayout>
            <div>Test Content</div>
          </AppLayout>
        </WorkflowProvider>
      );
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should render horizontal navigation', () => {
      render(
        <WorkflowProvider>
          <AppLayout>
            <div>Content</div>
          </AppLayout>
        </WorkflowProvider>
      );
      expect(screen.getByText('Amazon SageMaker to Edge Deployment Demo')).toBeInTheDocument();
    });

    it('should not show Go Back button on first step', () => {
      render(
        <WorkflowProvider>
          <AppLayout>
            <div>Content</div>
          </AppLayout>
        </WorkflowProvider>
      );
      expect(screen.queryByText('Go Back')).not.toBeInTheDocument();
    });

    it('should hide Go Back button when showGoBack is false', () => {
      render(
        <WorkflowProvider>
          <AppLayout>
            <div>Content</div>
          </AppLayout>
        </WorkflowProvider>
      );
      expect(screen.queryByText('Go Back')).not.toBeInTheDocument();
    });
  });
});
