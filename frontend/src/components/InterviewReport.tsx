import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './InterviewReport.css';

interface InterviewReportProps {
  interviewId: string;
  onBack: () => void;
}

export const InterviewReport: React.FC<InterviewReportProps> = ({ interviewId, onBack }) => {
  const [report, setReport] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);

  useEffect(() => {
    loadReport();
  }, [interviewId]);

  const loadReport = async () => {
    try {
      setLoading(true);
      
      // Get detailed interview data
      const detailsResponse = await axios.get(`/api/history/${interviewId}/details`);
      setDetails(detailsResponse.data);

      // Get AI generated report
      const reportResponse = await axios.get(`/api/history/${interviewId}/report`);
      setReport(reportResponse.data.report);
    } catch (err: any) {
      setError('Failed to load report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="report-loading">Generating your personalized report...</div>;
  }

  if (error) {
    return <div className="report-error">{error}</div>;
  }

  // Calculate statistics
  const correctAnswers = details?.questions?.filter((q: any) => q.answer?.is_correct).length || 0;
  const totalQuestions = details?.questions?.length || 0;
  const averageScore = details?.questions?.length > 0
    ? Math.round(details.questions.reduce((sum: number, q: any) => sum + (q.answer?.score || 0), 0) / totalQuestions)
    : 0;

  return (
    <div className="interview-report">
      <div className="report-container">
        <button onClick={onBack} className="back-btn">← Back to Dashboard</button>

        <div className="report-header">
          <h1>Interview Report</h1>
          <div className="report-meta">
            <span>{details?.interview_type}</span>
            <span>•</span>
            <span>{details?.difficulty}</span>
            <span>•</span>
            <span>{new Date(details?.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Statistics */}
        <div className="statistics">
          <div className="stat-card">
            <div className="stat-number">{averageScore}</div>
            <div className="stat-label">Average Score</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{correctAnswers}/{totalQuestions}</div>
            <div className="stat-label">Correct Answers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{Math.round((correctAnswers / totalQuestions) * 100)}%</div>
            <div className="stat-label">Success Rate</div>
          </div>
        </div>

        {/* AI Report */}
        <div className="ai-report">
          <h2>AI Evaluation Report</h2>
          <div className="report-content">
            {report.split('\n\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Detailed Answers */}
        <div className="detailed-answers">
          <h2>Detailed Answers</h2>
          {details?.questions?.map((q: any, i: number) => (
            <div key={i} className="answer-item">
              <div className="question-header">
                <h4>Question {i + 1}: {q.question_text.substring(0, 100)}...</h4>
                {q.answer && (
                  <div className={`answer-status ${q.answer.is_correct ? 'correct' : 'partial'}`}>
                    {q.answer.score}/100
                  </div>
                )}
              </div>
              {q.answer && (
                <div className="answer-detail">
                  <div className="your-answer">
                    <strong>Your Answer:</strong>
                    <p>{q.answer.user_answer.substring(0, 300)}...</p>
                  </div>
                  <div className="feedback">
                    <strong>Feedback:</strong>
                    <p>{q.answer.feedback}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="report-footer">
          <button onClick={onBack} className="primary-btn">Take another interview</button>
        </div>
      </div>
    </div>
  );
};
