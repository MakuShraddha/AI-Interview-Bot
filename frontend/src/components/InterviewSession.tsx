import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './InterviewSession.css';

interface InterviewSessionProps {
  resumeData: any;
  resumeId: string;
  interviewType: string;
  difficulty: string;
  onComplete: (interviewId: string) => void;
}

type Message = {
  id: string;
  sender: 'ai' | 'user' | 'system';
  text: string;
  questionId?: string;
  questionNumber?: number;
};

export const InterviewSession: React.FC<InterviewSessionProps> = ({
  resumeData,
  resumeId,
  interviewType,
  difficulty,
  onComplete
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [interviewId, setInterviewId] = useState<string>('');
  const [currentQuestionId, setCurrentQuestionId] = useState<string>('');
  const [questionNumber, setQuestionNumber] = useState<number>(1);
  const [totalQuestions, setTotalQuestions] = useState<number>(10);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const hasStartedRef = useRef(false);

  // start interview on mount
  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    startInterview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  };

  const addMessage = (msg: Message) => {
    setMessages(prev => [...prev, msg]);
  };

  const startInterview = async () => {
    try {
      setLoading(true);
      const resp = await axios.post('/api/interview/start', {
        resumeId,
        interviewType,
        difficulty
      });

      setInterviewId(resp.data.interviewId);
      setCurrentQuestionId(resp.data.questionId || '');
      setQuestionNumber(resp.data.questionNumber || 1);
      setTotalQuestions(resp.data.totalQuestions || 10);

      addMessage({ id: resp.data.questionId || 'q1', sender: 'ai', text: resp.data.question || '...' , questionId: resp.data.questionId, questionNumber: resp.data.questionNumber });
    } catch (err: any) {
      const detail = err.response?.data?.details || err.response?.data?.error || err.message;
      addMessage({
        id: 'err-start',
        sender: 'system',
        text: detail ? `Failed to start interview: ${detail}` : 'Failed to start interview. Please try again later.'
      });
    } finally {
      setLoading(false);
    }
  };

  const sendAnswer = async () => {
    if (!inputText.trim() || !interviewId || !currentQuestionId) return;

    const userMsgId = 'u_' + Date.now();
    addMessage({ id: userMsgId, sender: 'user', text: inputText });
    const answer = inputText;
    setInputText('');

    try {
      setLoading(true);
      const resp = await axios.post('/api/interview/answer', {
        interviewId,
        questionId: currentQuestionId,
        userAnswer: answer
      });

      const ev = resp.data.evaluation;
      // show evaluation as system message
      const evalTextParts: string[] = [];
      if (ev && typeof ev.score !== 'undefined') evalTextParts.push(`Score: ${ev.score}`);
      if (ev && ev.feedback) evalTextParts.push(`Feedback: ${ev.feedback}`);
      if (ev && ev.strengths && ev.strengths.length) evalTextParts.push(`Strengths: ${ev.strengths.join(', ')}`);
      if (ev && ev.improvements && ev.improvements.length) evalTextParts.push(`Improvements: ${ev.improvements.join(', ')}`);

      addMessage({ id: 'sys_' + Date.now(), sender: 'system', text: evalTextParts.join(' \n ') });

      if (resp.data.isComplete) {
        setIsComplete(true);
        addMessage({ id: 'done_' + Date.now(), sender: 'ai', text: 'Interview complete. Generating your report...' });
        setTimeout(() => onComplete(interviewId), 2000);
        return;
      }

      // otherwise append next AI question
      if (resp.data.nextQuestion) {
        setCurrentQuestionId(resp.data.nextQuestionId || '');
        setQuestionNumber(resp.data.questionNumber || (questionNumber + 1));
        addMessage({ id: resp.data.nextQuestionId || 'q_' + Date.now(), sender: 'ai', text: resp.data.nextQuestion, questionId: resp.data.nextQuestionId, questionNumber: resp.data.questionNumber });
      }
    } catch (err) {
      addMessage({ id: 'err_' + Date.now(), sender: 'system', text: 'Failed to process answer. Try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendAnswer();
    }
  };

  const candidateName = [resumeData?.meta?.name, resumeData?.name]
    .find(name => name && !/^unknown$/i.test(String(name))) || 'Candidate';

  return (
    <div className="interview-session chat">
      <div className="session-header chat-header">
        <div className="header-info">
          <h1>{candidateName}</h1>
          <p>{interviewType.charAt(0).toUpperCase() + interviewType.slice(1)} | {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</p>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-label">Question</span>
            <span className="stat-value">{questionNumber}/{totalQuestions}</span>
          </div>
        </div>
      </div>

      <div className="chat-container" ref={messagesRef}>
        {messages.map((m) => (
          <div key={m.id} className={`chat-bubble ${m.sender}`}>
            <div className="bubble-text">{m.text.split(' \n ').map((line, i) => <div key={i}>{line}</div>)}</div>
          </div>
        ))}
      </div>

      <div className="chat-input">
        <input value={inputText} onChange={e => setInputText(e.target.value)} onKeyDown={handleKeyDown} placeholder={loading ? 'Processing...' : 'Type your answer here and press Enter'} disabled={loading || isComplete} />
        <button onClick={sendAnswer} disabled={loading || isComplete || !inputText.trim()}>Send</button>
      </div>
    </div>
  );
};
