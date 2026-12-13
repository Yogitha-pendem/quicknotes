import { useEffect, useMemo, useState } from 'react';
import { FileText, Pin, Plus, Sparkles } from 'lucide-react';
import { createNote, deleteNote, getNotes, updateNote } from './api.js';
import AuthForm from './components/AuthForm.jsx';
import NoteForm from './components/NoteForm.jsx';
import NoteList from './components/NoteList.jsx';
import SearchFilter from './components/SearchFilter.jsx';

const colors = ['lavender', 'mint', 'peach', 'blue', 'rose'];
const blankNote = { title: '', content: '', color: 'lavender', priority: 'medium' };

function formatDate(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value));
}

function getStoredUser() {
  try {
    const user = JSON.parse(sessionStorage.getItem('quicknotes-user') || 'null');
    if (!sessionStorage.getItem('quicknotes-token')) {
      sessionStorage.removeItem('quicknotes-user');
      return null;
    }
    return user;
  } catch {
    sessionStorage.removeItem('quicknotes-token');
    sessionStorage.removeItem('quicknotes-user');
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);
  const [notes, setNotes] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) {
      setNotes([]);
      setLoading(false);
      return () => {
        active = false;
      };
    }
    setLoading(true);
    getNotes()
      .then((result) => {
        if (active) setNotes(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  function handleAuthenticated(session) {
    sessionStorage.setItem('quicknotes-token', session.token);
    sessionStorage.setItem('quicknotes-user', JSON.stringify(session.user));
    setError('');
    setUser(session.user);
  }

  function signOut() {
    sessionStorage.removeItem('quicknotes-token');
    sessionStorage.removeItem('quicknotes-user');
    setNotes([]);
    setEditor(null);
    setUser(null);
  }

  const visibleNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesFilter = activeFilter === 'all' || note.isPinned;
      const matchesPriority =
        priorityFilter === 'all' || (note.priority || 'medium') === priorityFilter;
      const matchesSearch =
        !query || `${note.title} ${note.content}`.toLowerCase().includes(query);
      return matchesFilter && matchesPriority && matchesSearch;
    });
  }, [activeFilter, notes, priorityFilter, search]);

  if (!user) return <AuthForm onAuthenticated={handleAuthenticated} />;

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
      priority: editor.priority || 'medium',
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

  function createNewNote() {
    setError('');
    setEditor({ ...blankNote });
  }

  function openNote(note) {
    setError('');
    setEditor({ ...note });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="QuickNotes home">
          <span className="brand-mark"><FileText size={19} strokeWidth={2.2} /></span>
          <span>quick<span>notes</span></span>
        </a>
        <button className="new-note-button" onClick={createNewNote}>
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
            <div className="avatar">{user.name?.[0]?.toUpperCase() || 'Q'}</div>
            <div><strong>{user.name}</strong><small>{user.email}</small></div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activeFilter === 'all' ? 'All notes' : 'Pinned'}</strong></div>
          <div className="topbar-actions">
            <div className="topbar-date">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</div>
            <button type="button" className="signout-button" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <section className="notes-section">
          <div className="page-heading">
            <div>
              <p className="eyebrow"><Sparkles size={14} /> YOUR THOUGHTS, IN ONE PLACE</p>
              <h1>{activeFilter === 'all' ? 'Your notes' : 'Pinned notes'}<span className="title-dot">.</span></h1>
              <p className="subtitle">Catch the thought before it floats away.</p>
            </div>
            <button className="primary-button" onClick={createNewNote}>
              <Plus size={18} /> Create a note
            </button>
          </div>

          <SearchFilter
            search={search}
            onSearchChange={setSearch}
            priority={priorityFilter}
            onPriorityChange={setPriorityFilter}
            count={visibleNotes.length}
          />

          {error && <div className="error-banner" role="alert">{error}</div>}
          <NoteList
            notes={visibleNotes}
            loading={loading}
            search={search}
            priorityFilter={priorityFilter}
            activeFilter={activeFilter}
            formatDate={formatDate}
            onOpen={openNote}
            onTogglePin={togglePin}
            onCreate={createNewNote}
          />
        </section>
        <footer className="page-footer"><span><span className="footer-status" /> All changes saved</span><span>Made for the thoughts that matter.</span></footer>
      </main>

      {editor && (
        <NoteForm
          note={editor}
          colors={colors}
          saving={saving}
          onChange={setEditor}
          onSave={saveNote}
          onClose={() => setEditor(null)}
          onDelete={removeNote}
        />
      )}
    </div>
  );
}
