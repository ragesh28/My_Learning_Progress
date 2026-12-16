import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, Minus, Plus, Search } from 'lucide-react';
import { DP_LEARNING_ORDER, IMMEDIATE_CHECKLIST, MASTERY_STEPS, PATTERN_RECOGNITION, PRACTICE_PLAN, ROADMAP_PHASES } from '../data/dsaRoadmap';
import { ROADMAP_ATLAS_IDS } from '../data/atlas';
import { NotesPanel } from '../notes/Notes';

const PROGRESS_KEY = 'my-learning-progress:roadmap';
const OLD_PROGRESS_KEY = 'dsa_ai_learning_progress_v2';
const topicCount = ROADMAP_PHASES.reduce((sum, phase) => sum + phase.topics.length, 0);
const practiceTarget = PRACTICE_PLAN.reduce((sum, group) => sum + group.target, 0);
type Progress = { completedTopics: string[]; completedChecklist: string[]; practiceSolved: Record<string, number> };

function readProgress(): Progress {
  const initial: Progress = { completedTopics: [], completedChecklist: [], practiceSolved: {} };
  try {
    const data = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? localStorage.getItem(OLD_PROGRESS_KEY) ?? '{}');
    const completedTopics = Array.isArray(data.completedTopics) ? data.completedTopics : [];
    const completedChecklist = Array.isArray(data.completedChecklist) ? data.completedChecklist : [];
    return {
      completedTopics: ROADMAP_PHASES.flatMap(({ topics }) => topics.map(({ id }) => id)).filter((id) => completedTopics.includes(id)),
      completedChecklist: IMMEDIATE_CHECKLIST.map(({ id }) => id).filter((id) => completedChecklist.includes(id)),
      practiceSolved: Object.fromEntries(PRACTICE_PLAN.map(({ id, target }) => {
        const value = data.practiceSolved?.[id];
        return [id, Number.isFinite(value) ? Math.min(target, Math.max(0, Math.floor(value))) : 0];
      })),
    };
  } catch {
    return initial;
  }
}

function PatternTable() {
  const [query, setQuery] = useState('');
  const result = PATTERN_RECOGNITION.filter((item) => `${item.clue} ${item.technique}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section className="learn-section">
      <div className="section-heading"><h2>Recognize the pattern</h2><p>Use each clue to choose a first approach. Check the problem’s rules before committing to it.</p></div>
      <div className="search-input pattern-search"><Search size={18} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search problem clues" placeholder="Search a clue or technique…" /></div>
      <div className="table-scroll"><table><thead><tr><th scope="col">When the problem asks for…</th><th scope="col">Try</th></tr></thead>
        <tbody>{result.map(({ clue, technique }) => <tr key={clue}><td>{clue}</td><td>{technique}</td></tr>)}</tbody>
      </table></div>
      {!result.length && <p className="notes-status">No clues match this search.</p>}
    </section>
  );
}

export function LearnDsa() {
  const [progress, setProgress] = useState(readProgress);
  useEffect(() => {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); }
    catch { /* Progress remains available for this tab if storage is disabled. */ }
  }, [progress]);

  function toggle(category: 'completedTopics' | 'completedChecklist', id: string) {
    setProgress((previous) => {
      const ids = previous[category];
      return { ...previous, [category]: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] };
    });
  }

  function countPractice(id: string, target: number, change: number) {
    setProgress((previous) => ({
      ...previous,
      practiceSolved: {
        ...previous.practiceSolved,
        [id]: Math.min(target, Math.max(0, (previous.practiceSolved[id] ?? 0) + change)),
      },
    }));
  }

  const totalSolved = Object.values(progress.practiceSolved).reduce((sum, count) => sum + count, 0);

  return (
    <>
      <header className="page-intro"><h1>Learn DSA</h1><p>Follow a six-phase Python roadmap from core ideas to interview practice.</p></header>
      <div className="learning-layout">
        <section>
          <div className="section-heading"><h2>Study roadmap</h2></div>
          <div className="phase-list">
            {ROADMAP_PHASES.map((phase) => {
              const count = phase.topics.filter(({ id }) => progress.completedTopics.includes(id)).length;
              return (
                <details className="phase" key={phase.phase} open={phase.phase === 1}>
                  <summary><span className="phase-order">{String(phase.phase).padStart(2, '0')}</span><span className="phase-title"><strong>{phase.title.replace(/^Phase \d+ — /, '')}</strong><small>{phase.level}</small></span><span className="phase-count">{count}/{phase.topics.length}</span><ChevronDown size={17} /></summary>
                  <div className="phase-body">
                    <p>{phase.subtitle}</p>
                    <ul className="roadmap-list">{phase.topics.map((topic) => (
                      <li key={topic.id}>
                        <label className="roadmap-check">
                          <input type="checkbox" checked={progress.completedTopics.includes(topic.id)} onChange={() => toggle('completedTopics', topic.id)} />
                          <span><strong>{topic.title}</strong><small>{topic.concepts.join(' · ')}</small></span>
                        </label>
                        <a className="icon-button" href={`#deep/${ROADMAP_ATLAS_IDS[topic.order - 1]}`} aria-label={`Open ${topic.title} lesson and notes`}><ArrowRight size={17} /></a>
                      </li>
                    ))}</ul>
                    {phase.pythonNote && <p className="python-note">{phase.pythonNote.replaceAll(' — ', '. ')}</p>}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
        <aside className="learning-aside">
          <div className="progress-summary">
            <div className="heading-icon"><BookOpen size={19} /><h2>Your progress</h2></div>
            <strong className="progress-total">{progress.completedTopics.length}<span> / {topicCount}</span></strong>
            <p>Topics completed · Saved in this browser</p>
            <progress value={progress.completedTopics.length} max={topicCount} aria-label="Roadmap progress" />
          </div>
          <div className="checklist">
            <div className="section-actions"><h2>Starter checklist</h2><span className="step-count">{progress.completedChecklist.length}/{IMMEDIATE_CHECKLIST.length}</span></div>
            <ul>{IMMEDIATE_CHECKLIST.map(({ id, title }) => (
              <li key={id}><label><input type="checkbox" checked={progress.completedChecklist.includes(id)} onChange={() => toggle('completedChecklist', id)} /><span>{title}</span></label></li>
            ))}</ul>
            {!!progress.completedChecklist.length && <button type="button" className="text-button" onClick={() => setProgress((previous) => ({ ...previous, completedChecklist: [] }))}>Reset checklist</button>}
          </div>
        </aside>
      </div>
      <PatternTable />
      <section className="learn-section">
        <div className="section-heading"><h2>150-problem practice plan</h2><p>Suggested balance · 45 easy, 90 medium, 15 hard.</p></div>
        <div className="practice-board">
          <div className="practice-total"><Check size={19} /><strong>{totalSolved} / {practiceTarget} solved</strong></div>
          <ul>{PRACTICE_PLAN.map(({ id, name, target, focus }) => {
            const count = progress.practiceSolved[id] ?? 0;
            return <li key={id}><div><strong>{name}</strong><small>{focus}</small></div><div className="practice-controls">
              <button type="button" className="icon-button" aria-label={`Remove one solved problem from ${name}`} disabled={count <= 0} onClick={() => countPractice(id, target, -1)}><Minus size={16} /></button>
              <span>{count}/{target}</span>
              <button type="button" className="icon-button" aria-label={`Add one solved problem to ${name}`} disabled={count >= target} onClick={() => countPractice(id, target, 1)}><Plus size={16} /></button>
            </div></li>;
          })}</ul>
        </div>
      </section>
      <section className="learn-section learning-guides">
        <details className="study-disclosure"><summary>Dynamic Programming learning order</summary><ol>{DP_LEARNING_ORDER.map((step) => <li key={step}>{step.replace(/^\d+\. /, '').replaceAll(' — ', ' · ')}</li>)}</ol></details>
        <details className="study-disclosure"><summary>Eight steps for learning a technique</summary>
          <ol>{MASTERY_STEPS.map((step) => <li key={step.step}><strong>{step.title}</strong> · {step.desc}</li>)}</ol>
        </details>
      </section>
      <NotesPanel scope="learn" label="Learn DSA" heading="Roadmap notes" />
    </>
  );
}
