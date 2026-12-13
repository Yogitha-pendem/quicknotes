import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  FileText,
  Menu,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { createNote, deleteNote, getNotes, updateNote } from './api.js';

const colors = ['lavender', 'mint', 'peach', 'blue', 'rose'];
const blankNote = { title: '', content: '', color: 'lavender' };

function formatDate(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value));
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getNotes()
      .then(setNotes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const visibleNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesFilter = activeFilter === 'all' || note.isPinned;
      const matchesSearch =
        !query || `${note.title} ${note.content}`.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, notes, search]);

  async function togglePin(note) {
    setError('');
    try {
      const updated = await updateNote(note._id, { isPinned: !note.isPinned });
      setNotes((current) => current.map((item) => (item._id === updated._id ? updated : item)));
      if (editor?._id === updated._id) setEditor(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveNote(event) {
    event.preventDefault();
    if (!editor || saving) return;
    setSaving(true);
    setError('');
    const payload = {
      title: editor.title.trim() || 'Untitled note',
      content: editor.content,
      color: editor.color,
    };
    try {
      const saved = editor._id
        ? await updateNote(editor._id, payload)
        : await createNote(payload);
      setNotes((current) =>
        editor._id
          ? current.map((note) => (note._id === saved._id ? saved : note))
          : [saved, ...current],
      );
      setEditor(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeNote() {
    if (!editor?._id) return;
    setError('');
    try {
      await deleteNote(editor._id);
      setNotes((current) => current.filter((note) => note._id !== editor._id));
      setEditor(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="QuickNotes home">
          <span className="brand-mark"><FileText size={19} strokeWidth={2.2} /></span>
          <span>quick<span>notes</span></span>
        </a>
        <button className="new-note-button" onClick={() => { setError(''); setEditor({ ...blankNote }); }}>
          <Plus size={18} /> New note <span className="shortcut">N</span>
        </button>
        <p className="nav-label">WORKSPACE</p>
        <nav className="sidebar-nav" aria-label="Notes">
          <button className={activeFilter === 'all' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveFilter('all')}>
            <FileText size={17} /> All notes <span>{notes.length}</span>
          </button>
          <button className={activeFilter === 'pinned' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveFilter('pinned')}>
            <Pin size={17} /> Pinned <span>{notes.filter((note) => note.isPinned).length}</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Sparkles size={16} /></span>
            <p>A little space for your big ideas.</p>
          </div>
          <div className="profile">
            <div className="avatar">Q</div>
            <div><strong>My workspace</strong><small>Personal space</small></div>
            <Menu size={17} className="profile-menu" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activeFilter === 'all' ? 'All notes' : 'Pinned'}</strong></div>
          <div className="topbar-date">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</div>
        </header>
        <section className="notes-section">
          <div className="page-heading">
            <div>
              <p className="eyebrow"><Sparkles size={14} /> YOUR THOUGHTS, IN ONE PLACE</p>
              <h1>{activeFilter === 'all' ? 'Your notes' : 'Pinned notes'}<span className="title-dot">.</span></h1>
              <p className="subtitle">Catch the thought before it floats away.</p>
            </div>
            <button className="primary-button" onClick={() => { setError(''); setEditor({ ...blankNote }); }}>
              <Plus size={18} /> Create a note
            </button>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your notes..." aria-label="Search notes" />
              {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}
            </div>
            <span className="note-count">{visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'}</span>
          </div>

          {error && <div className="error-banner" role="alert">{error}</div>}
          {loading ? (
            <div className="empty-state"><div className="loader" /><p>Getting your notes...</p></div>
          ) : visibleNotes.length ? (
            <div className="notes-grid">
              {visibleNotes.map((note) => (
                <article className={`note-card color-${note.color}`} key={note._id} onClick={() => { setError(''); setEditor({ ...note }); }}>
                  <div className="note-card-top">
                    <span className="note-date">{formatDate(note.updatedAt)}</span>
                    <button className={`icon-button pin-button ${note.isPinned ? 'pinned' : ''}`} onClick={(event) => { event.stopPropagation(); togglePin(note); }} aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}>
                      <Pin size={16} />
                    </button>
                  </div>
                  <h2>{note.title || 'Untitled note'}</h2>
                  <p className="note-excerpt">{note.content || 'No additional text'}</p>
                  <div className="note-card-footer"><span>Open note <ArrowUpRight size={14} /></span><span className="card-dot" /></div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-illustration"><FileText size={25} /></div>
              <h2>{search ? 'No notes found' : activeFilter === 'pinned' ? 'Nothing pinned yet' : 'A fresh page'}</h2>
              <p>{search ? 'Try another search to find what you need.' : activeFilter === 'pinned' ? 'Pin a note and it will be easy to find here.' : 'Start with a quick note. Your next big idea is waiting.'}</p>
              {!search && activeFilter === 'all' && <button className="text-button" onClick={() => setEditor({ ...blankNote })}><Plus size={16} /> Write your first note</button>}
            </div>
          )}
        </section>
        <footer className="page-footer"><span><span className="footer-status" /> All changes saved</span><span>Made for the thoughts that matter.</span></footer>
      </main>

      {editor && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditor(null); }}>
          <form className={`editor-modal color-${editor.color}`} onSubmit={saveNote}>
            <div className="editor-top">
              <span className="editor-label">{editor._id ? 'EDIT NOTE' : 'NEW NOTE'}</span>
              <button type="button" className="icon-button close-button" onClick={() => setEditor(null)} aria-label="Close editor"><X size={19} /></button>
            </div>
            <input className="editor-title" value={editor.title} onChange={(event) => setEditor({ ...editor, title: event.target.value })} placeholder="Give your note a title..." maxLength={120} autoFocus />
            <textarea className="editor-content" value={editor.content} onChange={(event) => setEditor({ ...editor, content: event.target.value })} placeholder="Start writing here..." maxLength={20000} />
            <div className="editor-bottom">
              <div className="color-picker" aria-label="Note color">
                {colors.map((color) => (
                  <button type="button" key={color} className={`color-swatch color-${color} ${editor.color === color ? 'selected' : ''}`} onClick={() => setEditor({ ...editor, color })} aria-label={`Set ${color} color`} />
                ))}
              </div>
              <div className="editor-actions">
                {editor._id && <button type="button" className="icon-button delete-button" onClick={removeNote} aria-label="Delete note"><Trash2 size={17} /></button>}
                <button type="button" className="cancel-button" onClick={() => setEditor(null)}>Cancel</button>
                <button className="save-button" disabled={saving}>{saving ? 'Saving...' : <><Check size={16} /> Save note</>}</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
