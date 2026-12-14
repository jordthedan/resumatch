import { useState } from 'react';

export default function Settings({
  apiKey,
  onApiKeyChange,
  aiEnabled,
  onAiEnabledChange,
  adzunaKeys,
  onAdzunaKeysChange,
}) {
  const [draft, setDraft] = useState(apiKey);
  const [adzunaAppIdDraft, setAdzunaAppIdDraft] = useState(adzunaKeys.appId);
  const [adzunaAppKeyDraft, setAdzunaAppKeyDraft] = useState(adzunaKeys.appKey);

  return (
    <div className="panel">
      <h2>Settings</h2>

      <h3>Australian jobs (Adzuna)</h3>
      <p className="muted">
        Seek, Indeed and Jora don't offer a free public API, so they can't be auto-searched here.
        Adzuna covers Australia and does have a free API — grab a free App ID + App Key from{' '}
        <a href="https://developer.adzuna.com/" target="_blank" rel="noreferrer">
          developer.adzuna.com
        </a>{' '}
        (no card required) and paste them below. Stored only in this browser.
      </p>
      <div className="row">
        <input
          type="text"
          placeholder="Adzuna App ID"
          value={adzunaAppIdDraft}
          onChange={(e) => setAdzunaAppIdDraft(e.target.value)}
        />
        <input
          type="password"
          placeholder="Adzuna App Key"
          value={adzunaAppKeyDraft}
          onChange={(e) => setAdzunaAppKeyDraft(e.target.value)}
        />
        <button onClick={() => onAdzunaKeysChange(adzunaAppIdDraft, adzunaAppKeyDraft)}>
          Save
        </button>
        {(adzunaKeys.appId || adzunaKeys.appKey) && (
          <button
            onClick={() => {
              setAdzunaAppIdDraft('');
              setAdzunaAppKeyDraft('');
              onAdzunaKeysChange('', '');
            }}
          >
            Clear
          </button>
        )}
      </div>

      <h3>AI match scoring</h3>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={aiEnabled}
          onChange={(e) => onAiEnabledChange(e.target.checked)}
        />
        Enable AI-powered match scoring (optional)
      </label>
      <p className="muted">
        The free keyword match always runs. AI scoring calls Anthropic's API directly from your
        browser using your own API key, which is stored only in this browser's localStorage. It is
        never sent anywhere except directly to api.anthropic.com. Do not enable this on a shared
        or public computer, and don't use this for a key you need to keep especially safe &mdash;
        localStorage isn't encrypted.
      </p>
      {aiEnabled && (
        <div className="row">
          <input
            type="password"
            placeholder="sk-ant-..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button onClick={() => onApiKeyChange(draft)}>Save key</button>
          {apiKey && <button onClick={() => { setDraft(''); onApiKeyChange(''); }}>Clear key</button>}
        </div>
      )}
    </div>
  );
}
