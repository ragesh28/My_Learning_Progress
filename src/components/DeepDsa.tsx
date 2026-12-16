import { useEffect, useState } from 'react';
import { ArrowRight, Boxes, ChevronDown, ChevronRight, ExternalLink, GitBranch, Search, Workflow, X } from 'lucide-react';
import { ATLAS, ATLAS_PARENTS, ATLAS_TOPICS, type AtlasTopic } from '../data/atlas';
import { NotesPanel } from '../notes/Notes';
import type { Difficulty } from '../types';
import { DemoPlayer } from './DemoPlayer';

const types = { root: 'Topic map', group: 'Topic group', ds: 'Data structure', technique: 'Technique', algorithm: 'Algorithm' };
const topics = Array.from(ATLAS_TOPICS.values());
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function ancestors(id: string): string[] {
  const chain: string[] = [];
  let parent = ATLAS_PARENTS.get(id);
  while (parent) {
    chain.unshift(parent.id);
    parent = ATLAS_PARENTS.get(parent.id);
  }
  return chain;
}

const searchIndex = new Map(topics.map((topic) => {
  const parents = ancestors(topic.id).map((id) => ATLAS_TOPICS.get(id)?.name ?? '');
  const old = [topic.summary ?? '', ...(topic.worksWith ?? []), ...(topic.exampleProblems ?? [])];
  return [topic.id, normalize([topic.name, types[topic.kind], ...parents, ...old].join(' '))];
}));

interface TreeProps {
  topic: AtlasTopic;
  selected: string;
  open: Set<string>;
  visible: Set<string>;
  filtering: boolean;
  toggle: (id: string) => void;
}

function TreeItem({ topic, selected, open, visible, filtering, toggle }: TreeProps) {
  if (!visible.has(topic.id)) return null;
  const branch = topic.children.filter((child) => visible.has(child.id));
  const expanded = filtering || open.has(topic.id);
  const Icon = topic.id === 'ds-root' ? Boxes : topic.id === 'alg-root' ? Workflow : null;
  return (
    <li>
      <div className={`tree-row ${selected === topic.id ? 'tree-current' : ''} ${Icon ? 'tree-root-row' : ''}`}>
        {branch.length ? (
          <button className="tree-toggle" type="button" aria-label={`${expanded ? 'Collapse' : 'Expand'} ${topic.name}`} aria-expanded={expanded} disabled={filtering} onClick={() => toggle(topic.id)}>
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        ) : <span className="tree-leaf" aria-hidden="true" />}
        <a href={`#deep/${topic.id}`} aria-current={selected === topic.id ? 'page' : undefined}>
          {Icon && <Icon size={17} />}<span>{topic.name}</span>
        </a>
      </div>
      {branch.length > 0 && expanded && <ul className="tree-children">{branch.map((child) => (
        <TreeItem key={child.id} topic={child} selected={selected} open={open} visible={visible} filtering={filtering} toggle={toggle} />
      ))}</ul>}
    </li>
  );
}

function Variations({ topic }: { topic: AtlasTopic }) {
  const [active, setActive] = useState<string | null>(null);
  if (!topic.children.length) return null;
  return (
    <section className="topic-variations">
      <h3>{topic.kind === 'technique' ? 'Variations and related topics' : 'Topics in this branch'}</h3>
      <div className="variation-list">
        {topic.children.map((child) => (
          <div className="variation" key={child.id}>
            <button type="button" className="variation-toggle" aria-expanded={active === child.id} onClick={() => setActive(active === child.id ? null : child.id)}>
              <span>{child.name}</span>{active === child.id ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            </button>
            {active === child.id && <div className="variation-content">
              <p>{child.lesson.what}</p>
              <DemoPlayer demo={child.lesson.demo} />
              <a className="inline-link" href={`#deep/${child.id}`}>Open topic and notes <ArrowRight size={15} /></a>
            </div>}
          </div>
        ))}
      </div>
    </section>
  );
}

function TwoPointerClues() {
  return (
    <section className="recognition-block">
      <h3>Clues that suggest Two Pointers</h3>
      <dl className="long-definitions">
        <div><dt>Sorted pairs or matching opposite ends</dt><dd>Start at both ends. Move the side that cannot be part of a good answer.</dd></div>
        <div><dt>Remove items, duplicates, or zeroes in place</dt><dd>Use one position to read and one to mark where the next kept value goes.</dd></div>
        <div><dt>Merge two inputs or check a subsequence</dt><dd>Keep one position in each sequence and move only the one you have finished with.</dd></div>
        <div><dt>Find a linked list’s middle or detect a loop</dt><dd>Move one pointer one link at a time and the other two links at a time.</dd></div>
      </dl>
      <p>Learn array indexes and basic sorting first. You can start Two Pointers before learning Binary Search.</p>
    </section>
  );
}

function TopicView({ topic }: { topic: AtlasTopic }) {
  const [expanded, setExpanded] = useState(false);
  const { lesson } = topic;
  const trail = ancestors(topic.id);
  return (
    <article className="topic-view" id="selected-topic">
      {trail.length > 0 && <nav className="breadcrumbs" aria-label="Topic path">
        {trail.map((id) => <a key={id} href={`#deep/${id}`}>{ATLAS_TOPICS.get(id)?.name}<ChevronRight size={13} /></a>)}
      </nav>}
      <div className="topic-heading">
        <div className="topic-meta"><GitBranch size={15} />{types[topic.kind]}{topic.difficulty && <span>{topic.difficulty}</span>}</div>
        <h2>{topic.name}</h2>
        <p>{lesson.what}</p>
      </div>
      <button className="more-details" type="button" aria-expanded={expanded} aria-controls="lesson-details" onClick={() => setExpanded(!expanded)}>
        <span>More details</span>{expanded ? <ChevronDown size={19} /> : <ChevronRight size={19} />}
      </button>
      <div id="lesson-details" hidden={!expanded}>
        {expanded && <div className="lesson-details">
          <div className="lesson-text">
            <div><h3>How it works</h3><p>{lesson.how}</p></div>
            <div><h3>When to use it</h3><p>{lesson.when}</p></div>
          </div>
          <DemoPlayer demo={lesson.demo} />
          {lesson.tip && <p className="lesson-tip">{lesson.tip}</p>}
          {(topic.timeComplexity || topic.spaceComplexity || !!topic.worksWith?.length) && (
            <dl className="topic-facts">
              {topic.worksWith?.length && <div><dt>Works with</dt><dd>{topic.worksWith.join(', ')}</dd></div>}
              {topic.timeComplexity && <div><dt>Time</dt><dd>{topic.timeComplexity}</dd></div>}
              {topic.spaceComplexity && <div><dt>Space</dt><dd>{topic.spaceComplexity}</dd></div>}
            </dl>
          )}
          {topic.id === 'tech-two-pointers' && <TwoPointerClues />}
          <Variations topic={topic} />
          {topic.exampleProblems?.length && <div className="topic-practice">
            <h3>Try these problems</h3>
            <ul className="tag-row">{topic.exampleProblems.map((problem) => <li key={problem}>{problem}</li>)}</ul>
          </div>}
          {topic.animation && <a className="resource-link" href={topic.animation.url} target="_blank" rel="noreferrer">
            <div><strong>{topic.animation.label}</strong><span>Free visualizer · {topic.animation.site}</span></div><ExternalLink size={18} />
          </a>}
        </div>}
      </div>
      <NotesPanel scope={`topic:${topic.id}`} label={topic.name} heading="Topic notes" />
    </article>
  );
}

export function DeepDsa({ topicId }: { topicId?: string }) {
  const selected = ATLAS_TOPICS.get(topicId ?? '') ?? ATLAS_TOPICS.get('tech-two-pointers')!;
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | ''>('');
  const [open, setOpen] = useState(() => new Set([...ATLAS.map((root) => root.id), ...ancestors(selected.id), selected.id]));
  useEffect(() => {
    setOpen((previous) => new Set([...previous, ...ancestors(selected.id)]));
  }, [selected.id]);
  const words = normalize(query).split(' ').filter(Boolean);
  const filtering = !!words.length || !!difficulty;
  const matches = topics.filter((topic) => !filtering ||
    ((!difficulty || topic.difficulty === difficulty) && words.every((word) => searchIndex.get(topic.id)?.includes(word))));
  const visible = new Set(matches.flatMap(({ id }) => [id, ...ancestors(id)]));

  function toggle(id: string) {
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <>
      <header className="page-intro"><h1>Deep DSA</h1><p>Explore how structures work, which techniques fit, and where to use them.</p></header>
      <div className="atlas-layout">
        <aside className="atlas-sidebar">
          <div className="atlas-tools">
            <div className="search-input">
              <Search size={18} aria-hidden="true" />
              <input type="search" aria-label="Search topics" placeholder="Search topics…" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <select aria-label="Filter by difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty | '')}>
              <option value="">All difficulties</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
            {filtering && <div className="filter-status" role="status">
              <span>{matches.length} {matches.length === 1 ? 'topic' : 'topics'} found</span>
              <button className="text-button" type="button" onClick={() => { setQuery(''); setDifficulty(''); }}><X size={14} /> Clear</button>
            </div>}
          </div>
          <nav className="topic-tree" aria-label="DSA topic trees">
            {visible.size ? <ul>{ATLAS.map((root) => (
              <TreeItem key={root.id} topic={root} selected={selected.id} open={open} visible={visible} filtering={filtering} toggle={toggle} />
            ))}</ul> : <p className="tree-empty">No topics match your filters.</p>}
          </nav>
        </aside>
        <TopicView key={selected.id} topic={selected} />
      </div>
      <NotesPanel scope="deep" label="Deep DSA" heading="Deep DSA notebook" />
    </>
  );
}
