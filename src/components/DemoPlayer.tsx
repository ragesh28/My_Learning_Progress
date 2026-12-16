import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { Demo, Frame, Lane } from '../data/visuals';

export function useTimeline(length: number, interval = 1450, autoPlay = false) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => autoPlay && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const last = length - 1;
  const running = playing && index < last;
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex(index + 1), interval);
    return () => window.clearTimeout(timer);
  }, [index, interval, running]);

  function go(position: number) {
    setPlaying(false);
    setIndex(Math.min(last, Math.max(0, position)));
  }
  function toggle() {
    if (running) {
      setPlaying(false);
    } else {
      if (index === last) setIndex(0);
      setPlaying(true);
    }
  }
  return { index, last, running, go, toggle };
}

type Timeline = ReturnType<typeof useTimeline>;

export function Playback({ timeline, compact = false }: { timeline: Timeline; compact?: boolean }) {
  const { index, last, running, go, toggle } = timeline;
  if (last < 1) return null;
  const ButtonIcon = running ? Pause : index === last ? RotateCcw : Play;
  const playLabel = running ? 'Pause' : index === last ? 'Replay' : 'Play';
  return (
    <div className="playback">
      <span className="step-count">Step {index + 1} / {last + 1}</span>
      <div className="playback-actions">
        {!compact && <button className="icon-button" type="button" aria-label="Reset steps" onClick={() => go(0)} disabled={index === 0 && !running}><RotateCcw size={16} /></button>}
        <button className="icon-button" type="button" aria-label="Previous step" onClick={() => go(index - 1)} disabled={index === 0}><ChevronLeft size={18} /></button>
        <button className="button playback-play" type="button" onClick={toggle}><ButtonIcon size={15} /> {playLabel}</button>
        <button className="icon-button" type="button" aria-label="Next step" onClick={() => go(index + 1)} disabled={index === last}><ChevronRight size={18} /></button>
      </div>
    </div>
  );
}

export function LaneDiagram({ lane }: { lane: Lane }) {
  const { label, cells, marks, mode } = lane;
  const LinkedArrow = mode === 'reverse' ? ArrowLeft : ArrowRight;
  return (
    <div className={`lane lane-${mode}`}>
      {label && <div className="lane-label">{label}</div>}
      {cells.length === 0 ? <span className="lane-empty">Empty</span> : (
        <div className="lane-scroll">
          <div className="lane-content" style={{ '--cells': cells.length } as CSSProperties}>
            <div className="lane-grid">
              {cells.map((value, i) => {
                const marker = marks.find(([position]) => position === i);
                const tone = marker ? marker[2] ?? 'blue' : '';
                return (
                  <div className="lane-slot" key={i}>
                    <div className={`diagram-cell ${tone ? `tone-${tone}` : ''}`}>
                      {value}
                      {i < cells.length - 1 && (mode === 'chain' || mode === 'reverse' || mode === 'double') && (
                        <span className="chain-arrow" aria-hidden="true">
                          <LinkedArrow size={16} />
                          {mode === 'double' && <ArrowLeft size={16} />}
                        </span>
                      )}
                    </div>
                    {mode === 'array' && <span className="array-index">{i}</span>}
                  </div>
                );
              })}
            </div>
            {marks.some(([, label]) => label) && (
              <div className="pointer-track">
                {marks.filter(([, label]) => label).map(([position, name, tone = 'blue'], i, all) => {
                  const shared = all.filter(([slot]) => slot === position);
                  const offset = shared.length > 1 ? (shared.findIndex(([, label]) => label === name) - 0.5) * 47 : 0;
                  return (
                    <span
                      className={`pointer pointer-${tone}`}
                      key={name + i}
                      style={{ left: `calc(${(position + 0.5) * 100 / cells.length}% + ${offset}px)` }}
                    ><ArrowUp size={17} aria-hidden="true" />{name}</span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function NetworkDiagram({ value }: { value: NonNullable<Frame['network']> }) {
  const { graph, marks, path } = value;
  const ratio = 2.65;
  return (
    <div className="network-graph" style={{ aspectRatio: ratio }}>
      {graph.edges.map(([start, end, weight], i) => {
        const [, x, y] = graph.nodes[start];
        const [, x2, y2] = graph.nodes[end];
        const angle = Math.atan2((y2 - y) / ratio, x2 - x) * 180 / Math.PI;
        const size = Math.hypot(x2 - x, (y2 - y) / ratio);
        const active = path.includes(i);
        return (
          <div className={`network-edge ${active ? 'edge-active' : ''}`} key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, transform: `rotate(${angle}deg)` }}>
            {graph.directed && <ChevronRight className="edge-arrow" size={15} aria-hidden="true" />}
            {weight !== undefined && <span className="edge-weight" style={{ '--rotation': `${-angle}deg` } as CSSProperties}>{weight}</span>}
          </div>
        );
      })}
      {graph.nodes.map(([name, x, y], index) => {
        const marker = marks.find(([position]) => position === index);
        const labels = marks.filter(([position, label]) => position === index && label);
        return (
          <div className="network-node" style={{ left: `${x}%`, top: `${y}%` }} key={name}>
            <span className={`diagram-cell ${marker ? `tone-${marker[2] ?? 'blue'}` : ''}`}>{name}</span>
            {labels.length > 0 && <span className="node-marker">{labels.map(([, label, tone]) =>
              <span key={label} className={`pointer-${tone ?? 'blue'}`}>{label}</span>,
            )}</span>}
          </div>
        );
      })}
    </div>
  );
}

export function DemoPlayer({ demo, compact = false }: { demo: Demo; compact?: boolean }) {
  const timeline = useTimeline(demo.frames.length);
  const frame = demo.frames[timeline.index];
  return (
    <section className={`demo-player ${compact ? 'compact-demo' : ''}`} aria-label={demo.title}>
      <div className="demo-heading">
        <span className="demo-signal" aria-hidden="true"><Play size={13} /></span>
        <h3>{demo.title}</h3>
      </div>
      <div className="demo-canvas">
        {frame.network && <NetworkDiagram value={frame.network} />}
        {frame.lanes.map((row, i) => <LaneDiagram key={`${row.label}-${i}`} lane={row} />)}
      </div>
      <p className="demo-narration" aria-live={timeline.running ? 'off' : 'polite'}>{frame.text}</p>
      <Playback timeline={timeline} compact={compact} />
    </section>
  );
}
