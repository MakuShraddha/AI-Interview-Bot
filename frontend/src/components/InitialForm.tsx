import React, { useState } from 'react';
import axios from 'axios';
import './InitialForm.css';

interface InitialFormProps {
  onResumeUploaded: (resumeId: string, data: any) => void;
}

export const InitialForm: React.FC<InitialFormProps> = ({ onResumeUploaded }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [email, setEmail] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isGmail = (e: string) => /@gmail\.com$/i.test(e.trim());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    if (selected) {
      const isPdf = selected.type === 'application/pdf' || selected.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        setError('Please upload a PDF file');
        return;
      }
      setFile(selected);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (!name || !age || !graduationYear || !email) {
      setError('Please fill all fields');
      return;
    }
    if (!isGmail(email)) {
      setError('Please use a Gmail address (example@gmail.com)');
      return;
    }
    if (!file) {
      setError('Please attach your resume (PDF)');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const form = new FormData();
      form.append('resume', file);
      form.append('name', name);
      form.append('age', age);
      form.append('graduationYear', graduationYear);
      form.append('email', email);

      const resp = await axios.post('/api/resume/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (resp.data.success) {
        const returned = resp.data.data || {};
        const metaFromResp = returned.meta || { name, age: parseInt(age, 10) || null, graduationYear: parseInt(graduationYear, 10) || null, email };
        const merged = { ...returned, meta: metaFromResp };
        onResumeUploaded(resp.data.resumeId, merged);
      } else {
        setError(resp.data.error || 'Upload failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.details || err.response?.data?.error || err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="initial-form-shell">
      <div className="neon-backdrop" />
      <div className="tiles-container">
        <div className="tile form-tile floating">
          <h2>Welcome — Tell us about you</h2>

          <div className="field-grid">
            <label>
              Name
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
            </label>

            <label>
              Age
              <input value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 25" />
            </label>

            <label>
              Graduation Year
              <input value={graduationYear} onChange={e => setGraduationYear(e.target.value)} placeholder="e.g. 2024" />
            </label>

            <label>
              Gmail
              <input value={email} onChange={e => setEmail(e.target.value)} placeholder="name@gmail.com" />
            </label>
          </div>

          <div className="file-row">
            <input id="init-resume-input" type="file" accept=".pdf" onChange={handleFileChange} />
            <label htmlFor="init-resume-input" className="file-label">{file ? file.name : 'Choose PDF resume'}</label>
          </div>

          {error && <div className="error">{error}</div>}

          <div className="actions">
            <button className="primary" onClick={handleSubmit} disabled={loading}>{loading ? 'Uploading...' : 'Start'}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InitialForm;
