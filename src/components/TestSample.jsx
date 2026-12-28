import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './TestSample.css';

const questions = [
  {
    prompt: 'A college placed 90 of 120 students. What was its placement rate?',
    choices: ['65%', '75%', '80%'],
    correct: 1,
    why: '90 divided by 120 is 0.75, or 75%.',
  },
  {
    prompt: 'Which data structure processes requests in the order they arrive?',
    choices: ['Queue', 'Stack', 'Set'],
    correct: 0,
    why: 'A queue removes the oldest item first, just like a line at a ticket counter.',
  },
  {
    prompt: 'An array contains [4, 7, 9, 12]. With indexing starting at zero, which value is at index 2?',
    choices: ['7', '12', '9'],
    correct: 2,
    why: 'The first three indices are 0, 1 and 2. Their values are 4, 7 and 9.',
  },
];

export function TestSample() {
  const dialog = useRef(null);
  const { hash } = useLocation();
  const navigate = useNavigate();
  const fromResources = hash === '#free-resources';

  useEffect(() => {
    if (fromResources) dialog.current.showModal();
    else dialog.current.close();
  }, [fromResources]);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(null);
  const question = questions[step];
  const last = step === questions.length - 1;

  return (
    <>
      <button className="pyr-text-action sample-trigger" type="button" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}>Test sample</button>
      <dialog className="sample-test" ref={dialog} aria-labelledby="sample-question"
        onClose={() => {
          setStep(0);
          setAnswer(null);
          if (fromResources) navigate('/', { replace: true });
        }}>
        <header>
          Placement practice · {step + 1} of {questions.length}
          <button type="button" aria-label="Close practice test" onClick={() => dialog.current.close()}>×</button>
        </header>
        <h3 id="sample-question" aria-live="polite">{question.prompt}</h3>
        {question.choices.map((choice, index) => (
          <button key={choice} className="sample-choice" type="button"
            aria-pressed={answer === index} onClick={() => setAnswer(index)}>{choice}</button>
        ))}
        <div role="status">
          {answer !== null && <p><strong>{answer === question.correct ? 'Correct. ' : 'Not quite. '}</strong>{question.why}</p>}
        </div>
        <button type="button" className="pyr-btn pyr-btn-primary" disabled={answer === null}
          onClick={() => {
            if (last) return dialog.current.close();
            setStep(step + 1);
            setAnswer(null);
            dialog.current.focus();
            dialog.current.scrollTop = 0;
          }}>{last ? 'Finish practice' : 'Next question →'}</button>
      </dialog>
    </>
  );
}
