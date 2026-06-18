import React, { useState } from 'react';
import './InterviewSetup.css';

export interface InterviewConfig {
  type: 'coding' | 'theory' | 'behavioral' | 'systemdesign' | 'conceptbased';
  difficulty: 'easy' | 'medium' | 'hard';
}

interface InterviewSetupProps {
  resumeData: any;
  onStartInterview: (config: InterviewConfig, updatedResumeData: any) => void;
  loading?: boolean;
}

export const InterviewSetup: React.FC<InterviewSetupProps> = ({
  resumeData,
  onStartInterview,
  loading = false
}) => {
  const [selectedType, setSelectedType] = useState<InterviewConfig['type']>('coding');
  const [selectedDifficulty, setSelectedDifficulty] = useState<InterviewConfig['difficulty']>('medium');
  const [candidateName, setCandidateName] = useState(resumeData?.meta?.name || resumeData?.name || '');
  const [email, setEmail] = useState(resumeData?.meta?.email || resumeData?.email || '');
  const [phone, setPhone] = useState(resumeData?.meta?.phone || resumeData?.phone || '');
  const [error, setError] = useState<string | null>(null);

  const interviewTypes = [
    {
      id: 'coding',
      title: 'Coding Interview',
      description: 'Test your programming and algorithm skills'
    },
    {
      id: 'theory',
      title: 'Theory Interview',
      description: 'Assess knowledge of concepts and principles'
    },
    {
      id: 'behavioral',
      title: 'Behavioral Interview',
      description: 'Evaluate soft skills and work experience'
    },
    {
      id: 'systemdesign',
      title: 'System Design',
      description: 'Test architectural and design skills'
    },
    {
      id: 'conceptbased',
      title: 'Concept-Based',
      description: 'Deep dive into specific concepts'
    }
  ];

  const difficulties = [
    { id: 'easy', label: 'Easy', color: '#51cf66' },
    { id: 'medium', label: 'Medium', color: '#ffd43b' },
    { id: 'hard', label: 'Hard', color: '#ff6b6b' }
  ];

  const displayName = [candidateName, resumeData?.meta?.name, resumeData?.name]
    .find(name => name && !/^unknown$/i.test(String(name))) || 'Your resume';
  const resumeEmail = email || resumeData?.meta?.email || resumeData?.email || 'Not provided';
  const resumePhone = phone || resumeData?.meta?.phone || resumeData?.phone || 'Not provided';
  const resumeAge = resumeData?.meta?.age || '-';
  const resumeGraduationYear = resumeData?.meta?.graduationYear || '-';
  const resumeSkills = Array.isArray(resumeData?.skills) ? resumeData.skills : [];

  const handleStart = () => {
    if (!candidateName.trim() || !resumeEmail.trim()) {
      setError('Please provide your name and email before starting the interview.');
      return;
    }
    setError(null);
    onStartInterview(
      { type: selectedType, difficulty: selectedDifficulty },
      {
        ...resumeData,
        name: candidateName,
        email: resumeEmail,
        phone: resumePhone
      }
    );
  };

  return (
    <div className="interview-setup single-pane">
      <div className="setup-card">
        <h1>Interview Setup</h1>
        <p className="subtitle">One page. One scroll. Questions start from your resume keywords.</p>

        <div className="resume-summary">
          <h2>{displayName}</h2>
          <div className="resume-summary-row">
            <span>Email: {resumeEmail}</span>
            <span>Phone: {resumePhone}</span>
            <span>Age: {resumeAge}</span>
            <span>Graduation: {resumeGraduationYear}</span>
          </div>
          <div className="resume-summary-row">
            <span>Skills: {resumeSkills.length > 0 ? resumeSkills.join(', ') : 'Not detected'}</span>
          </div>
        </div>

        <div className="section">
          <h2>Your Details</h2>
          <div className="form-grid">
            <label>
              Name
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Full name"
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={resumeEmail}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
              />
            </label>
            <label>
              Phone
              <input
                type="tel"
                value={resumePhone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="123-456-7890"
              />
            </label>
          </div>
        </div>

        <div className="section">
          <h2>Select Interview Type</h2>
          <div className="interview-types">
            {interviewTypes.map((type) => (
              <button
                key={type.id}
                className={`type-card ${selectedType === type.id ? 'selected' : ''}`}
                onClick={() => setSelectedType(type.id as InterviewConfig['type'])}
              >
                <div className="type-title">{type.title}</div>
                <div className="type-description">{type.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="section">
          <h2>Select Difficulty</h2>
          <div className="difficulties">
            {difficulties.map((diff) => (
              <button
                key={diff.id}
                className={`difficulty-btn ${selectedDifficulty === diff.id ? 'active' : ''}`}
                style={{
                  borderColor: selectedDifficulty === diff.id ? diff.color : '#444',
                  color: selectedDifficulty === diff.id ? diff.color : '#ccc'
                }}
                onClick={() => setSelectedDifficulty(diff.id as InterviewConfig['difficulty'])}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button className="start-btn" onClick={handleStart} disabled={loading}>
          {loading ? 'Starting...' : 'Start Interview'}
        </button>
      </div>
    </div>
  );
};
