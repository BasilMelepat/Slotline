import { useEffect, useRef, useState } from 'react';
import ProjectChip from './ProjectChip.jsx';
import { activeCount, elapsed, fmt12, fmtClock, status } from '../lib/time.js';
import { copyText } from '../lib/clipboard.js';

export default function MailCard({ item, now, onEdit, onToggle, onDelete, onClearNote, onCopied }) {
  const s = status(item, now);
  const [armed, setArmed] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const timer2 = useRef(0);
  const timer3 = useRef(0);
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(timer2.current); clearTimeout(timer3.current); }, []);

  const copyNote = async (e) => {
    e.stopPropagation();
    const ok = await copyText(item.note);
    if (!ok) return onCopied('Could not copy the note.');
    setCopied(true);
    clearTimeout(timer3.current);
    timer3.current = setTimeout(() => setCopied(false), 1500);
  };
  const clearNote = (e) => {
    e.stopPropagation();
    if (clearArmed) {
      clearTimeout(timer2.current);
      setClearArmed(false);
      onClearNote(item);
    } else {
      setClearArmed(true);
      timer2.current = setTimeout(() => setClearArmed(false), 3000);
    }
  };

  const showTime = s.phase !== 'active';
  const projects = [...item.projects].sort((a, b) => Number(b.active) - Number(a.active));

  const del = (e) => {
    e.stopPropagation();
    if (armed) {
      clearTimeout(timer.current);
      onDelete(item);
    } else {
      setArmed(true);
      timer.current = setTimeout(() => setArmed(false), 3000);
    }
  };

  return (
    <li
      className={`card tone-${s.tone}`}
      style={s.phase !== 'active' ? { '--p': s.progress } : undefined}
      tabIndex={0}
      role="button"
      aria-label={`Edit ${item.mail}`}
      onClick={() => onEdit(item)}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onEdit(item);
        }
      }}
    >
      <div className="card-top">
        <span className="cd">{s.text}</span>
        {s.since > 0 && (
          <span className="since">since {fmtClock(s.since)} · {elapsed(now - s.since)}</span>
        )}
        {showTime && <span className="time">{fmt12(item.start)}</span>}
        <button type="button" className={`del${armed ? ' armed' : ''}`} onClick={del} aria-label={`Delete ${item.mail}`}>
          {armed ? 'Sure?' : '❌'}
        </button>
      </div>
      <div className="mail">{item.mail}</div>
      <div className="chips">
        {projects.length === 0 && <span className="muted">No projects</span>}
        {projects.map((p) => (
          <ProjectChip key={p.name} project={p} onToggle={() => onToggle(item, p.name)} />
        ))}
        {projects.length > 0 && (
          <span className="cnt">
            {activeCount(item)} of {projects.length} active
          </span>
        )}
      </div>
      {item.note && (
        <div className="note-box">
          <div className="note-head">
            <span className="note-lbl">Note</span>
            <button type="button" className="mini" onClick={copyNote} aria-label={`Copy note for ${item.mail}`}>{copied ? 'Copied' : 'Copy'}</button>
            <button type="button" className={`mini${clearArmed ? ' armed' : ''}`} onClick={clearNote} aria-label={`Clear note for ${item.mail}`}>{clearArmed ? 'Sure?' : 'Clear'}</button>
          </div>
          <p className="note">{item.note}</p>
        </div>
      )}
    </li>
  );
}
