import { useRef, useState } from 'react';
import { extractTextFromFile } from '../lib/resumeParse';

export default function ResumeUpload({ resume, onResumeChange }) {
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file) {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const text = await extractTextFromFile(file);
      if (!text.trim()) {
        setError('No text could be extracted from that file. Try pasting your resume text instead.');
      } else {
        onResumeChange(text, file.name);
      }
    } catch (e) {
      setError(`Could not read file: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h2>Your resume</h2>
      <p className="muted">
        Upload a PDF, Word (.docx), or text resume, or paste it below. It's parsed and kept in your browser only
        (localStorage) &mdash; nothing is uploaded to a server.
      </p>
      <div className="row">
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {busy && <span className="muted">Parsing…</span>}
        {resume.fileName && <span className="muted">Loaded: {resume.fileName}</span>}
      </div>
      {error && <p className="error">{error}</p>}
      <textarea
        rows={10}
        placeholder="…or paste your resume text here"
        value={resume.text}
        onChange={(e) => onResumeChange(e.target.value, resume.fileName)}
      />
      <p className="muted">{resume.text.length} characters loaded</p>
    </div>
  );
}
