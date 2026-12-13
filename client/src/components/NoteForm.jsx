import { Check, Trash2, X } from 'lucide-react';

export default function NoteForm({
  note,
  colors,
  saving,
  onChange,
  onSave,
  onClose,
  onDelete,
}) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <form className={`editor-modal color-${note.color}`} onSubmit={onSave}>
        <div className="editor-top">
          <span className="editor-label">{note._id ? 'EDIT NOTE' : 'NEW NOTE'}</span>
          <button type="button" className="icon-button close-button" onClick={onClose} aria-label="Close editor"><X size={19} /></button>
        </div>
        <input
          className="editor-title"
          value={note.title}
          onChange={(event) => onChange({ ...note, title: event.target.value })}
          placeholder="Give your note a title..."
          maxLength={120}
          autoFocus
        />
        <textarea
          className="editor-content"
          value={note.content}
          onChange={(event) => onChange({ ...note, content: event.target.value })}
          placeholder="Start writing here..."
          maxLength={20000}
        />
        <label className="priority-control">
          Priority
          <select
            value={note.priority || 'medium'}
            onChange={(event) => onChange({ ...note, priority: event.target.value })}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
        <div className="editor-bottom">
          <div className="color-picker" aria-label="Note color">
            {colors.map((color) => (
              <button
                type="button"
                key={color}
                className={`color-swatch color-${color} ${note.color === color ? 'selected' : ''}`}
                onClick={() => onChange({ ...note, color })}
                aria-label={`Set ${color} color`}
              />
            ))}
          </div>
          <div className="editor-actions">
            {note._id && <button type="button" className="icon-button delete-button" onClick={onDelete} aria-label="Delete note"><Trash2 size={17} /></button>}
            <button type="button" className="cancel-button" onClick={onClose}>Cancel</button>
            <button className="save-button" disabled={saving}>{saving ? 'Saving...' : <><Check size={16} /> Save note</>}</button>
          </div>
        </div>
      </form>
    </div>
  );
}
