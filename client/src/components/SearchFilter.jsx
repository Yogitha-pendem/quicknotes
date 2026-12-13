import { Search, X } from 'lucide-react';

export default function SearchFilter({ search, onSearchChange, count }) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <Search size={17} />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search your notes..."
          aria-label="Search notes"
        />
        {search && <button className="clear-search" onClick={() => onSearchChange('')} aria-label="Clear search"><X size={15} /></button>}
      </div>
      <span className="note-count">{count} {count === 1 ? 'note' : 'notes'}</span>
    </div>
  );
}
