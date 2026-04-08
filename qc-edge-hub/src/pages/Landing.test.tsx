import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Landing } from './Landing';
import { WorkflowProvider } from '../contexts/WorkflowContext';

describe('Landing Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const renderWithProviders = () => {
    return render(
      <WorkflowProvider>
        <Landing />
      </WorkflowProvider>
    );
  };

  it('should render page title', () => {
    renderWithProviders();

    // Check for the main heading text
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Amazon SageMaker to Edge/i);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Deployment Demo/i);
  });

  it('should render subtitle', () => {
    renderWithProviders();

    expect(
      screen.getByText('Fine-tune, optimize, and deploy AI models for edge devices')
    ).toBeInTheDocument();
  });

  it('should render Get Started button', () => {
    renderWithProviders();

    const button = screen.getByRole('button', { name: /get started/i });
    expect(button).toBeInTheDocument();
  });

  it('should navigate to select-model step when Get Started is clicked', () => {
    renderWithProviders();

    const button = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(button);

    // Check that workflow state was updated in localStorage
    const workflowState = JSON.parse(
      localStorage.getItem('qc-edge-hub-workflow-state') || '{}'
    );
    expect(workflowState.currentStep).toBe('select-model');
  });

  it('should render AWS logo', () => {
    renderWithProviders();

    const awsLogo = screen.getByAltText('Powered by AWS');
    expect(awsLogo).toBeInTheDocument();
    expect(awsLogo).toHaveAttribute('src', '/PoweredByAWS_vert_RGB_1c_White.svg');
  });

  it('should render Qualcomm AI Hub logo', () => {
    renderWithProviders();

    const qualcommLogo = screen.getByAltText('Powered by Qualcomm AI Hub');
    expect(qualcommLogo).toBeInTheDocument();
    expect(qualcommLogo).toHaveAttribute('src', '/powered-by-qualcomm-ai-hub.svg');
  });

  it('should render footer disclaimer', () => {
    renderWithProviders();

    expect(
      screen.getByText('This is a demonstration application for educational purposes only.')
    ).toBeInTheDocument();
  });

  it('should have proper styling classes', () => {
    const { container } = renderWithProviders();

    // Check for gradient background
    const mainDiv = container.querySelector('.bg-gradient-to-b');
    expect(mainDiv).toBeInTheDocument();
  });
});
