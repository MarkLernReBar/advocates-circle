import React, { useState } from 'react';
import Typography from '../../components/base/Typography';
import Card from '../../components/shared/Card';
import { Button, Tabs, Tab } from '../../components/base';
import { OnboardingSettings } from '../../components/features/admin/OnboardingSettings';
import { SubmissionSettings } from '../../components/features/admin/SubmissionSettings';
import { ProgramMetrics } from '../../components/features/admin/ProgramMetrics';

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('onboarding');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <Typography variant="h2">Program Settings</Typography>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="onboarding" label="Onboarding" />
        <Tab value="submissions" label="Submissions" />
        <Tab value="metrics" label="Program Metrics" />
      </Tabs>

      <div className="mt-6">
        {activeTab === 'onboarding' && (
          <OnboardingSettings />
        )}
        
        {activeTab === 'submissions' && (
          <SubmissionSettings />
        )}
        
        {activeTab === 'metrics' && (
          <ProgramMetrics />
        )}
      </div>
    </div>
  );
};

export default SettingsPage; 