import { useState } from 'react';
import ResumeUpload from './components/ResumeUpload';
import JobSearch from './components/JobSearch';
import SavedJobs from './components/SavedJobs';
import Settings from './components/Settings';
import {
  getResume,
  setResume as persistResume,
  getSavedJobs,
  upsertSavedJob,
  removeSavedJob,
  getApiKey,
  setApiKey as persistApiKey,
  getAiEnabled,
  setAiEnabled as persistAiEnabled,
  getAdzunaKeys,
  setAdzunaKeys as persistAdzunaKeys,
} from './lib/storage';
import './App.css';

const TABS = ['Resume', 'Search', 'Tracker', 'Settings'];

export default function App() {
  const [tab, setTab] = useState('Resume');
  const [resume, setResumeState] = useState(getResume());
  const [savedJobs, setSavedJobsState] = useState(getSavedJobs());
  const [apiKey, setApiKeyState] = useState(getApiKey());
  const [aiEnabled, setAiEnabledState] = useState(getAiEnabled());
  const [adzunaKeys, setAdzunaKeysState] = useState(getAdzunaKeys());

  function handleResumeChange(text, fileName) {
    persistResume(text, fileName);
    setResumeState({ text, fileName });
  }

  function handleSaveJob(job) {
    setSavedJobsState(upsertSavedJob(job));
  }

  function handleUpdateJob(job) {
    setSavedJobsState(upsertSavedJob(job));
  }

  function handleRemoveJob(id) {
    setSavedJobsState(removeSavedJob(id));
  }

  function handleApiKeyChange(key) {
    persistApiKey(key);
    setApiKeyState(key);
  }

  function handleAiEnabledChange(enabled) {
    persistAiEnabled(enabled);
    setAiEnabledState(enabled);
  }

  function handleAdzunaKeysChange(appId, appKey) {
    persistAdzunaKeys(appId, appKey);
    setAdzunaKeysState({ appId, appKey });
  }

  return (
    <div className="app">
      <header>
        <h1>ResuMatch</h1>
        <p className="muted">Upload your resume, auto-find jobs, see how well you match.</p>
      </header>
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <main>
        {tab === 'Resume' && (
          <ResumeUpload resume={resume} onResumeChange={handleResumeChange} />
        )}
        {tab === 'Search' && (
          <JobSearch
            resume={resume}
            savedJobs={savedJobs}
            onSaveJob={handleSaveJob}
            apiKey={apiKey}
            aiEnabled={aiEnabled}
            adzunaKeys={adzunaKeys}
          />
        )}
        {tab === 'Tracker' && (
          <SavedJobs savedJobs={savedJobs} onUpdateJob={handleUpdateJob} onRemoveJob={handleRemoveJob} />
        )}
        {tab === 'Settings' && (
          <Settings
            apiKey={apiKey}
            onApiKeyChange={handleApiKeyChange}
            aiEnabled={aiEnabled}
            onAiEnabledChange={handleAiEnabledChange}
            adzunaKeys={adzunaKeys}
            onAdzunaKeysChange={handleAdzunaKeysChange}
          />
        )}
      </main>
    </div>
  );
}
