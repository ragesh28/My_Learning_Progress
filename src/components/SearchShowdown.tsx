import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Play, Search } from 'lucide-react';
import { BINARY_LEVELS, lane, SEARCH_TARGET, SORTED_ARRAY, type Mark } from '../data/visuals';
import { LaneDiagram, Playback, useTimeline } from './DemoPlayer';

const linearChecks = SORTED_ARRAY.indexOf(SEARCH_TARGET) + 1;
const totalFrames = linearChecks + BINARY_LEVELS.length + 1;

function SearchRun() {
  const timeline = useTimeline(totalFrames, 890, true);
  const { index } = timeline;
  const levels = BINARY_LEVELS.slice(0, Math.max(0, Math.min(index - linearChecks + 1, BINARY_LEVELS.length)));
  const step = levels.at(-1);
  const linearIndex = Math.min(index, linearChecks - 1);
  const found = linearIndex + 1 === linearChecks;
  const visual = SORTED_ARRAY.map((_, i): Mark | undefined => {
    if (!step) {
      if (i === linearIndex) return [i, found ? 'Found' : 'Checking', found ? 'green' : 'blue'];
      if (i < linearIndex) return [i, '', 'muted'];
    } else {
      if (i === step.mid) return [i, step.direction === 'found' ? 'Found' : 'Middle', step.direction === 'found' ? 'green' : 'blue'];
      if (i < step.low || i > step.high) return [i, '', 'muted'];
    }
  }).filter((mark): mark is Mark => !!mark);

  return (
    <>
      <div className="search-demo-array">
        <LaneDiagram lane={lane(step ? 'Binary Search on the sorted array' : 'Linear Search from index 0', SORTED_ARRAY, visual)} />
        <p aria-live={timeline.running ? 'off' : 'polite'}>
          {step ? step.direction === 'found'
            ? `The middle value is ${SEARCH_TARGET}. Found it at index ${step.mid}.`
            : `${SEARCH_TARGET} is ${step.direction === 'right' ? 'larger' : 'smaller'} than ${step.value}. Keep only the ${step.direction} side.`
            : found ? `Found ${SEARCH_TARGET} at index ${linearIndex} after ${linearChecks} checks.`
              : `Index ${linearIndex} holds ${SORTED_ARRAY[linearIndex]}. Move one slot to the right.`}
        </p>
      </div>
      <Playback timeline={timeline} />
      {levels.length > 0 && <div className="binary-splits" aria-label="Binary search splitting tree">
        {levels.map(({ low, high, mid, value, direction }, level) => (
          <div className="binary-level" key={mid}>
            {level > 0 && <ArrowDown className="split-arrow" size={16} aria-hidden="true" />}
            <div className="split-parent">
              <small>Indexes {low}–{high}</small><strong>{value}</strong>
              <span>{direction === 'found' ? 'Target found' : `Middle at index ${mid}`}</span>
            </div>
            {direction !== 'found' && <div className="split-children">
              <span className={direction === 'left' ? 'keep-branch' : ''}>{low}–{mid - 1} · {direction === 'left' ? 'Keep left' : 'Drop left'}</span>
              <span className={direction === 'right' ? 'keep-branch' : ''}>{mid + 1}–{high} · {direction === 'right' ? 'Keep right' : 'Drop right'}</span>
            </div>}
          </div>
        ))}
      </div>}
      {index === timeline.last && <div className="search-result" aria-live="polite">
        <div className="result-linear"><span>Linear Search</span><strong>{linearChecks} checks</strong><small>O(n) time · O(1) extra space</small></div>
        <div className="result-binary"><span>Binary Search · Winner in this example</span><strong>{BINARY_LEVELS.length} checks</strong><small>O(log n) time · O(1) extra space with a loop</small></div>
      </div>}
    </>
  );
}

export function SearchShowdown() {
  const [ready, setReady] = useState(false);
  const [opened, setOpened] = useState(false);
  const challenge = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = challenge.current;
    if (!element) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timer = window.setTimeout(() => setReady(true), 2000);
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section className="home-section search-section" id="search" ref={challenge}>
      <div className="section-heading"><h2>How would you find {SEARCH_TARGET}?</h2>
        <p>Compare a one-by-one search with a search that cuts a sorted list in half.</p>
      </div>
      <div className="search-workshop">
        <div className="workshop-top"><Search size={19} aria-hidden="true" /><h3>Linear Search vs. Binary Search</h3><span>Target <strong>{SEARCH_TARGET}</strong></span></div>
        {opened ? <SearchRun /> : (
          <div className="search-challenge">
            <LaneDiagram lane={lane('Sorted array', SORTED_ARRAY)} />
            <div className="challenge-action">
              <p>Binary Search needs sorted data. Which value would you check first?</p>
              {ready && <button className="button button-primary answer-button" type="button" onClick={() => setOpened(true)}><Play size={15} /> Show answer <ArrowRight size={16} /></button>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
