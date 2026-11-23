// client/src/contexts/InterviewContext.jsx — Interview session state management
import { createContext, useContext, useReducer } from 'react';

const InterviewContext = createContext();

const initialState = {
  // Setup
  jobRole: '',
  interviewType: 'Technical',
  difficulty: 'Medium',
  resumeText: '',

  // Session
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  evaluations: [],
  sessionId: null,
  startTime: null,

  // Results
  results: null,
  interviewId: null,
};

function interviewReducer(state, action) {
  switch (action.type) {
    case 'SET_SETUP':
      return { ...state, ...action.payload };

    case 'SET_QUESTIONS':
      return {
        ...state,
        questions: action.payload,
        currentQuestionIndex: 0,
        answers: [],
        evaluations: [],
        sessionId: crypto.randomUUID(),
        startTime: Date.now(),
      };

    case 'SUBMIT_ANSWER': {
      const newAnswers = [...state.answers];
      newAnswers[state.currentQuestionIndex] = action.payload;
      return { ...state, answers: newAnswers };
    }

    case 'ADD_EVALUATION': {
      const newEvaluations = [...state.evaluations];
      newEvaluations[state.currentQuestionIndex] = action.payload;
      return { ...state, evaluations: newEvaluations };
    }

    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.min(
          state.currentQuestionIndex + 1,
          state.questions.length - 1
        ),
      };

    case 'SET_RESULTS':
      return { ...state, results: action.payload.results, interviewId: action.payload.interviewId };

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

export function InterviewProvider({ children }) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);

  const actions = {
    setSetup: (setup) => dispatch({ type: 'SET_SETUP', payload: setup }),
    setQuestions: (questions) => dispatch({ type: 'SET_QUESTIONS', payload: questions }),
    submitAnswer: (answer) => dispatch({ type: 'SUBMIT_ANSWER', payload: answer }),
    addEvaluation: (evaluation) => dispatch({ type: 'ADD_EVALUATION', payload: evaluation }),
    nextQuestion: () => dispatch({ type: 'NEXT_QUESTION' }),
    setResults: (results, interviewId) => dispatch({ type: 'SET_RESULTS', payload: { results, interviewId } }),
    reset: () => dispatch({ type: 'RESET' }),
  };

  return (
    <InterviewContext.Provider value={{ state, actions }}>
      {children}
    </InterviewContext.Provider>
  );
}

export function useInterview() {
  const ctx = useContext(InterviewContext);
  if (!ctx) throw new Error('useInterview must be used within InterviewProvider');
  return ctx;
}
