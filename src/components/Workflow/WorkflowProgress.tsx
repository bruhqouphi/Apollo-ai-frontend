import React from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Upload, BarChart3, Brain, PieChart, Download } from 'lucide-react';
import { useUserContext, WorkflowStep } from '../../context/UserContext';
import { useNavigate } from 'react-router-dom';

const stepConfig = {
  upload: {
    label: 'Upload Data',
    icon: Upload,
    path: '/upload',
    description: 'Upload business datasets'
  },
  analysis: {
    label: 'Data Analysis',
    icon: BarChart3,
    path: '/analysis',
    description: 'Statistical analysis'
  },
  insights: {
    label: 'AI Insights',
    icon: Brain,
    path: '/insights',
    description: 'AI-powered insights'
  },
  visualization: {
    label: 'Visualizations',
    icon: PieChart,
    path: '/charts',
    description: 'Create charts'
  },
  export: {
    label: 'Export',
    icon: Download,
    path: '/downloads',
    description: 'Export reports'
  }
};

const WorkflowProgress: React.FC = () => {
  const { workflow, canProceedToStep, getNextStep, getPreviousStep } = useUserContext();
  const navigate = useNavigate();

  const steps: WorkflowStep[] = ['upload', 'analysis', 'insights', 'visualization', 'export'];

  const handleStepClick = (step: WorkflowStep) => {
    if (canProceedToStep(step)) {
      navigate(stepConfig[step].path);
    }
  };

  const getStepStatus = (step: WorkflowStep) => {
    if (workflow.currentStep === step) {
      return 'current';
    }
    if (workflow.completedSteps.includes(step)) {
      return 'completed';
    }
    if (canProceedToStep(step)) {
      return 'available';
    }
    return 'locked';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Analysis Workflow</h3>
        <div className="text-sm text-gray-600">
          Step {steps.indexOf(workflow.currentStep) + 1} of {steps.length}
        </div>
      </div>

      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const status = getStepStatus(step);
          const config = stepConfig[step];
          const Icon = config.icon;
          const isClickable = status !== 'locked';

          return (
            <React.Fragment key={step}>
              <motion.div
                className={`flex flex-col items-center cursor-pointer transition-all duration-200 ${
                  isClickable ? 'hover:scale-105' : ''
                }`}
                onClick={() => isClickable && handleStepClick(step)}
                whileHover={isClickable ? { scale: 1.05 } : {}}
                whileTap={isClickable ? { scale: 0.95 } : {}}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all duration-200 ${
                    status === 'completed'
                      ? 'bg-gray-700 text-white'
                      : status === 'current'
                      ? 'bg-gray-900 text-white ring-4 ring-gray-700/30'
                      : status === 'available'
                      ? 'bg-gray-200 text-gray-700 border-2 border-gray-300'
                      : 'bg-gray-100 text-gray-500 border-2 border-gray-200'
                  }`}
                >
                  {status === 'completed' ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <div className="text-center">
                  <div
                    className={`text-sm font-medium transition-colors duration-200 ${
                      status === 'completed'
                        ? 'text-gray-700'
                        : status === 'current'
                        ? 'text-gray-900'
                        : status === 'available'
                        ? 'text-gray-700'
                        : 'text-gray-500'
                    }`}
                  >
                    {config.label}
                  </div>
                  <div
                    className={`text-xs transition-colors duration-200 ${
                      status === 'completed'
                        ? 'text-gray-600'
                        : status === 'current'
                        ? 'text-gray-700'
                        : 'text-gray-500'
                    }`}
                  >
                    {config.description}
                  </div>
                </div>
              </motion.div>

              {index < steps.length - 1 && (
                <div className="flex-1 mx-4">
                  <div
                    className={`h-0.5 transition-all duration-300 ${
                      workflow.completedSteps.includes(step)
                        ? 'bg-gray-600'
                        : 'bg-gray-200'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between mt-6">
        <motion.button
          onClick={() => {
            const prevStep = getPreviousStep();
            if (prevStep) {
              navigate(stepConfig[prevStep].path);
            }
          }}
          disabled={!getPreviousStep()}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
            getPreviousStep()
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              : 'bg-gray-50 text-gray-400 cursor-not-allowed'
          }`}
          whileHover={getPreviousStep() ? { scale: 1.02 } : {}}
          whileTap={getPreviousStep() ? { scale: 0.98 } : {}}
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          <span>Previous</span>
        </motion.button>

        <motion.button
          onClick={() => {
            const nextStep = getNextStep();
            if (nextStep && canProceedToStep(nextStep)) {
              navigate(stepConfig[nextStep].path);
            }
          }}
          disabled={!getNextStep() || !canProceedToStep(getNextStep()!)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
            getNextStep() && canProceedToStep(getNextStep()!)
              ? 'bg-gray-900 text-white hover:bg-gray-800'
              : 'bg-gray-50 text-gray-400 cursor-not-allowed'
          }`}
          whileHover={
            getNextStep() && canProceedToStep(getNextStep()!) ? { scale: 1.02 } : {}
          }
          whileTap={
            getNextStep() && canProceedToStep(getNextStep()!) ? { scale: 0.98 } : {}
          }
        >
          <span>Next</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Error display */}
      {workflow.error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg"
        >
          <div className="text-red-700 text-sm">{workflow.error}</div>
        </motion.div>
      )}

      {/* Processing indicator */}
      {workflow.isProcessing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 flex items-center justify-center space-x-2 text-gray-600"
        >
          <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Processing...</span>
        </motion.div>
      )}
    </div>
  );
};

export default WorkflowProgress; 