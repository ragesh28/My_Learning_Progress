import { ArrowDown, ArrowRight, ArrowUpRight, Boxes, Compass, GitBranch, Route } from 'lucide-react';
import { COMPLEXITY_GUIDE, DATA_STRUCTURE_EXAMPLES, LEARNING_CHAINS } from '../data/dsaRoadmap';
import { OPPOSITE_DEMO } from '../data/visuals';
import { NotesPanel } from '../notes/Notes';
import { DemoPlayer } from './DemoPlayer';
import { SearchShowdown } from './SearchShowdown';

export function DsaHome() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="hero-mark" aria-hidden="true"><Compass size={15} /></span> Data Structures & Algorithms</p>
          <h1>Learn DSA<br /><span>by seeing it.</span></h1>
          <p className="hero-lead">Build intuition with visual examples, a step-by-step roadmap, and notes you can revisit.</p>
          <div className="hero-actions">
            <a href="#learn" className="button button-primary">Start learning <ArrowRight size={18} /></a>
            <a href="#home/search" className="button button-quiet">Try the search demo <ArrowDown size={17} /></a>
          </div>
        </div>
        <div className="hero-example">
          <div className="example-bar">
            <span><GitBranch size={16} /> Two Pointers</span>
            <a href="#deep/tech-two-pointers" className="example-link">Full lesson <ArrowUpRight size={15} /></a>
          </div>
          <DemoPlayer demo={OPPOSITE_DEMO} compact />
        </div>
      </section>
      <section className="home-section fundamentals">
        <div className="section-heading"><h2>Start with the fundamentals</h2><p>How you store data shapes how you solve the problem.</p></div>
        <div className="foundation-grid">
          <article className="foundation-card">
            <span className="foundation-icon"><Boxes size={22} /></span>
            <h3>Data structures</h3>
            <p>A data structure organizes information. An array puts it in numbered slots. A queue keeps it in arrival order.</p>
            <a className="inline-link" href="#deep/ds-root">Explore data structures <ArrowUpRight size={15} /></a>
          </article>
          <article className="foundation-card">
            <span className="foundation-icon"><Route size={23} /></span>
            <h3>Algorithms</h3>
            <p>An algorithm gives you steps to solve a task. Linear Search checks items one by one. Binary Search uses sorted order to skip whole groups.</p>
            <a className="inline-link" href="#deep/alg-root">Explore algorithms <ArrowUpRight size={15} /></a>
          </article>
        </div>
      </section>
      <SearchShowdown />
      <section className="home-section">
        <div className="section-heading"><h2>Pick a structure for the job</h2><p>Use these everyday examples to remember what each structure is good at.</p></div>
        <div className="definition-group">
          {DATA_STRUCTURE_EXAMPLES.map(({ group, description, items }, index) => (
            <details className="study-disclosure" open={index === 0} key={group}>
              <summary>{group}</summary><p>{description}</p>
              <dl className="long-definitions">{items.map((item) => (
                <div key={item.name}><dt>{item.name}</dt><dd>{item.what} {item.realWorld.replaceAll(' — ', '. ')}</dd></div>
              ))}</dl>
            </details>
          ))}
        </div>
      </section>
      <section className="home-section">
        <div className="section-heading"><h2>Time and space complexity</h2>
          <p>Time tracks how the work grows. Space tracks how much extra memory you need.</p>
        </div>
        <div className="complexity-list">
          {COMPLEXITY_GUIDE.map(({ notation, name, realExample, spaceExample }) => (
            <article key={notation}><span className="complexity-notation">{notation}</span><div><h3>{name}</h3><p>{realExample}</p><p><strong>Space example</strong> · {spaceExample}</p></div></article>
          ))}
        </div>
      </section>
      <section className="home-section">
        <div className="section-heading"><h2>Learn related topics together</h2></div>
        <div className="chain-list">{LEARNING_CHAINS.map(({ title, steps }) => (
          <article key={title}><h3>{title.replace(' Chain', '')}</h3>
            <ol>{steps.map((step, index) => <li key={step}>{index > 0 && <ArrowRight size={14} aria-hidden="true" />}{step}</li>)}</ol>
          </article>
        ))}</div>
      </section>
      <NotesPanel scope="home" label="DSA Home" heading="DSA Home notes" />
    </>
  );
}
