import { FileText, Plus } from 'lucide-react';
import NoteCard from './NoteCard.jsx';

export default function NoteList({
  notes,
  loading,
  search,
  activeFilter,
  priorityFilter,
  formatDate,
  onOpen,
  onTogglePin,
  onCreate,
}) {
  if (loading) {
    return <div className="empty-state"><div className="loader" /><p>Getting your notes...</p></div>;
  }

  if (notes.length) {
    return (
      <div className="notes-grid">
        {notes.map((note) => (
          <NoteCard
            key={note._id}
            note={note}
            formatDate={formatDate}
            onOpen={onOpen}
            onTogglePin={onTogglePin}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-illustration"><FileText size={25} /></div>
      <h2>{search || priorityFilter !== 'all' ? 'No notes found' : activeFilter === 'pinned' ? 'Nothing pinned yet' : 'A fresh page'}</h2>
      <p>{search || priorityFilter !== 'all' ? 'Try another search or priority to find what you need.' : activeFilter === 'pinned' ? 'Pin a note and it will be easy to find here.' : 'Start with a quick note. Your next big idea is waiting.'}</p>
      {!search && activeFilter === 'all' && <button className="text-button" onClick={onCreate}><Plus size={16} /> Write your first note</button>}
    </div>
  );
}
