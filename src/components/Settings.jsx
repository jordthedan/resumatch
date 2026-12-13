import { useState } from 'react';

export default function Settings({ apiKey, onApiKeyChange, aiEnabled, onAiEnabledChange }) {
  const [draft, setDraft] = useState(apiKey);

  return (
    <div className="panel">
      <h2>Settings</h2>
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
