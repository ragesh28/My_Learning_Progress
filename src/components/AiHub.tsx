import { useState } from 'react';
import { ArrowRight, BookOpen, Cpu, ExternalLink, Plus, Search } from 'lucide-react';
import { AI_CATEGORIES, AI_STATUSES, type AiCategory, type AiStatus } from '../../shared/notes';
import { AI_ENGINEERING_PRACTICE, AI_SKILL_GROUPS, AI_SKILL_TOTAL, GPT_STAGES } from '../data/aiRoadmap';
import { frame, lane, type Demo } from '../data/visuals';
import { NoteList, useNotebook } from '../notes/Notes';
import { DemoPlayer } from './DemoPlayer';

const tokens = ['The', 'cat', 'sat', '.'];
const nextTokenDemo: Demo = { title: 'How GPT learns to predict the next token', frames: [
  frame('Read “The” and predict “cat”. At this position, the model can only use “The”.',
    lane('Training text', tokens, [[0, 'Visible', 'blue'], [1, 'Predict', 'orange'], [2, '', 'muted'], [3, '', 'muted']], 'plain')),
  frame('At the next position, the model can see “The cat”. Its target is “sat”.',
    lane('Training text', tokens, [[0, '', 'blue'], [1, 'Latest input', 'blue'], [2, 'Predict', 'orange'], [3, '', 'muted']], 'plain')),
  frame('After “The cat sat”, the model predicts the period. The attention mask keeps the answer out of the context for this prediction.',
    lane('Training text', tokens, [[0, '', 'blue'], [1, '', 'blue'], [2, 'Latest input', 'blue'], [3, 'Predict', 'orange']], 'plain')),
] };

function SkillsRoadmap() {
  const [query, setQuery] = useState('');
  const [groupId, setGroupId] = useState('');
  const search = query.trim().toLowerCase();
  const groups = AI_SKILL_GROUPS.filter((group) => !groupId || group.id === groupId).map((group) => ({
    ...group,
    skills: group.skills.filter(([topic]) => topic.toLowerCase().includes(search)),
  })).filter((group) => group.skills.length);
  const count = groups.reduce((total, group) => total + group.skills.length, 0);

  return (
    <>
      <div className="ai-focus">
        <article>
          <h2>Skills you can build on</h2>
          <p>Use your Python, NumPy, supervised learning, and regression practice to set up experiments. Your physics and math background helps with tensor operations, gradients, and probability.</p>
        </article>
        <article>
          <h2>Focus before the first GPT build</h2>
          <p>Write a PyTorch training loop, learn tokenization, and implement masked self-attention. Then train a small decoder and check it on held-out text.</p>
          <a className="inline-link" href="#ai/gpt">Open the GPT project path <ArrowRight size={16} /></a>
        </article>
      </div>
      <section className="ai-inventory" aria-label="AI engineering skills">
        <div className="section-heading"><h2>Skills inventory</h2><p>Your current levels and the targets you set for AI engineering.</p></div>
        <div className="ai-skills-filter">
          <div className="search-input"><Search size={19} aria-hidden="true" /><input type="search" aria-label="Search AI skills" placeholder="Search a skill…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
          <select aria-label="Filter AI skill groups" value={groupId} onChange={(event) => setGroupId(event.target.value)}>
            <option value="">All skill groups</option>
            {AI_SKILL_GROUPS.map((group) => <option value={group.id} key={group.id}>{group.name}</option>)}
          </select>
          <span className="ai-result-count" role="status">{count} / {AI_SKILL_TOTAL} skills</span>
        </div>
        <div className="ai-skill-groups">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`skills-${group.id}`}>
              <h3 id={`skills-${group.id}`}>{group.name}</h3>
              <div className="table-scroll"><table className="skill-table">
                <thead><tr><th scope="col">Topic</th><th scope="col">Current level</th><th scope="col">{group.targetLabel}</th></tr></thead>
                <tbody>{group.skills.map(([topic, current, target]) => (
                  <tr key={topic}><th scope="row">{topic}</th><td>{current}</td><td>{target}</td></tr>
                ))}</tbody>
              </table></div>
            </section>
          ))}
          {!count && <p className="notes-empty">No skills match this search.</p>}
        </div>
      </section>
    </>
  );
}

function SmallGpt() {
  return (
    <>
      <div className="gpt-intro">
        <section>
          <h2>Build a small GPT from scratch</h2>
          <p>Train a decoder-only model that continues short prompts. Start with a character tokenizer, a context of 64 or 128 tokens, and a few transformer blocks. Use a small, permitted text dataset and check each stage before adding scale.</p>
          <div className="gpt-prereq">
            <div><h3>Apply what you know</h3><p>Python for batching and testing, linear algebra for matrix operations, and supervised learning for losses and validation.</p></div>
            <div><h3>Learn for this build</h3><p>PyTorch autograd, tokenization, positional information, causal attention, and text generation.</p></div>
          </div>
        </section>
        <DemoPlayer demo={nextTokenDemo} />
      </div>
      <section className="gpt-stages">
        <div className="section-heading"><h2>Project milestones</h2><p>At each stage, build one piece and run a small check before moving on.</p></div>
        <ol>
          {GPT_STAGES.map((stage) => (
            <li key={stage.id}>
              <h3>{stage.title}</h3>
              <p>{stage.build}</p>
              <p className="gpt-stage-check"><strong>How to check it</strong> {stage.check}</p>
              <a className="inline-link" href={stage.resource.url} target="_blank" rel="noreferrer">{stage.resource.name} <ExternalLink size={15} /></a>
            </li>
          ))}
        </ol>
      </section>
      <section className="gpt-stages">
        <div className="section-heading"><h2>Beyond the first model</h2><p>Use the small model as a baseline for AI engineering projects.</p></div>
        <dl className="long-definitions">{AI_ENGINEERING_PRACTICE.map(({ name, text }) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      </section>
    </>
  );
}

function Notebook() {
  const book = useNotebook();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AiCategory | ''>('');
  const [status, setStatus] = useState<AiStatus | ''>('');
  const text = query.trim().toLowerCase();
  const items = book.notes.filter((note) => (
    note.scope === 'ai' && (!category || note.category === category) && (!status || note.status === status)
    && [note.title, note.content, ...(note.tags ?? [])].some((value) => value.toLowerCase().includes(text))
  ));
  const empty = text || category || status ? 'No notes match these filters.' : book.owner ? 'Add a paper, a resource link, or a note to get started.' : 'No public AI notes yet.';
  return (
    <section className="ai-library">
      <div className="section-actions"><h2>Reading and notes</h2>
        <button className="button button-primary" type="button" onClick={() => book.compose({ scope: 'ai', label: 'AI notebook', category: category || undefined })}><Plus size={18} /> Add note</button>
      </div>
      <div className="ai-filters">
        <div className="search-input"><Search size={18} aria-hidden="true" /><input type="search" aria-label="Search AI notes" placeholder="Search titles, notes, or tags…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <select aria-label="AI note category" value={category} onChange={(event) => setCategory(event.target.value as AiCategory | '')}><option value="">All categories</option>{AI_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="AI reading status" value={status} onChange={(event) => setStatus(event.target.value as AiStatus | '')}><option value="">All reading statuses</option>{AI_STATUSES.map((item) => <option key={item}>{item}</option>)}</select>
      </div>
      <NoteList notes={items} label="AI notebook" empty={empty} />
    </section>
  );
}

export function AiHub({ view }: { view?: string }) {
  const section = view === 'gpt' || view === 'notes' ? view : 'skills';
  const book = useNotebook();

  return (
    <>
      <header className="page-intro ai-intro">
        <div><h1>AI engineering</h1><p>Track your skills, build a small GPT, and save notes from what you learn.</p></div>
        {section !== 'notes' && <button className="button button-outline" type="button" onClick={() => book.compose({ scope: 'ai', label: 'AI notebook' })}><Plus size={18} /> Add note</button>}
      </header>
      <nav className="ai-nav" aria-label="AI engineering sections">
        <a href="#ai" aria-current={section === 'skills' ? 'page' : undefined}>Skills roadmap</a>
        <a href="#ai/gpt" aria-current={section === 'gpt' ? 'page' : undefined}><Cpu size={16} aria-hidden="true" /> Build a small GPT</a>
        <a href="#ai/notes" aria-current={section === 'notes' ? 'page' : undefined}><BookOpen size={16} aria-hidden="true" /> Notebook</a>
      </nav>
      {section === 'skills' && <SkillsRoadmap />}
      {section === 'gpt' && <SmallGpt />}
      {section === 'notes' && <Notebook />}
    </>
  );
}
