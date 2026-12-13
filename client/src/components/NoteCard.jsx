import { ArrowUpRight, Pin } from 'lucide-react';

export default function NoteCard({ note, formatDate, onOpen, onTogglePin }) {
  return (
    <article className={`note-card color-${note.color}`} onClick={() => onOpen(note)}>
      <div className="note-card-top">
        <span className="note-date">{formatDate(note.updatedAt)}</span>
        <div className="note-card-actions">
          <span className={`priority-badge priority-${note.priority || 'medium'}`}>
            {(note.priority || 'medium').charAt(0).toUpperCase() + (note.priority || 'medium').slice(1)}
          </span>
          <button
            className={`icon-button pin-button ${note.isPinned ? 'pinned' : ''}`}
            onClick={(event) => {
              event.stopPropagation();
              onTogglePin(note);
            }}
            aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
          >
            <Pin size={16} />
          </button>
        </div>
      </div>
      <h2>{note.title || 'Untitled note'}</h2>
      <p className="note-excerpt">{note.content || 'No additional text'}</p>
      <div className="note-card-footer"><span>Open note <ArrowUpRight size={14} /></span><span className="card-dot" /></div>
    </article>
  );
}
