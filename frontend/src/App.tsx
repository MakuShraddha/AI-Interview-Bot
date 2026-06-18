import React, { useState } from 'react';
import { InitialForm } from './components/InitialForm';
import { InterviewSetup, InterviewConfig } from './components/InterviewSetup';
import { InterviewSession } from './components/InterviewSession';
import { InterviewReport } from './components/InterviewReport';
import './App.css';

type AppState = 'upload' | 'setup' | 'session' | 'report';

interface SessionData {
  resumeId: string;
  resumeData: any;
  interviewId?: string;
  config?: InterviewConfig;
}

function App() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [sessionData, setSessionData] = useState<SessionData>({
    resumeId: '',
    resumeData: null
  });

  const handleResumeUploaded = (resumeId: string, resumeData: any) => {
    setSessionData({ resumeId, resumeData });
    setAppState('setup');
  };

  const handleStartInterview = async (config: InterviewConfig, updatedResumeData: any) => {
    setSessionData(prev => ({ ...prev, config, resumeData: updatedResumeData }));
    setAppState('session');
  };

  const handleInterviewComplete = (interviewId: string) => {
    setSessionData(prev => ({ ...prev, interviewId }));
    setAppState('report');
  };

  const handleBackToDashboard = () => {
    setAppState('upload');
    setSessionData({ resumeId: '', resumeData: null });
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI Interviewer Bot</h1>
        <p>Master your interview skills with AI-powered practice</p>
      </header>

         <main className="app-main">
           <div className="container-center">
             {appState === 'upload' && (
               <InitialForm onResumeUploaded={handleResumeUploaded} />
             )}

             {appState === 'setup' && (
               <InterviewSetup
                 resumeData={sessionData.resumeData}
                 onStartInterview={handleStartInterview}
               />
             )}

             {appState === 'session' && sessionData.config && (
               <InterviewSession
                 resumeData={sessionData.resumeData}
                 resumeId={sessionData.resumeId}
                 interviewType={sessionData.config.type}
                 difficulty={sessionData.config.difficulty}
                 onComplete={handleInterviewComplete}
               />
             )}

             {appState === 'report' && (
               <InterviewReport
                 interviewId={sessionData.interviewId || ''}
                 onBack={handleBackToDashboard}
               />
             )}
           </div>

      </main>

      <footer className="app-footer">
        <p>© 2024 AI Interviewer Bot. Powered by OpenAI GPT-5 mini</p>
      </footer>
    </div>
  );
}

export default App;
