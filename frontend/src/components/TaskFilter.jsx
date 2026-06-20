import React from 'react';
import './TaskFilter.css';

export default function TaskFilter({ 
  search, 
  setSearch, 
  statusFilter, 
  setStatusFilter, 
  sortBy, 
  sortOrder, 
  setSort 
}) {
  const statusOptions = ['All', 'Pending', 'In Progress', 'Completed'];

  const handleSortChange = (e) => {
    const value = e.target.value;
    if (value === 'newest') {
      setSort('created_at', 'DESC');
    } else if (value === 'oldest') {
      setSort('created_at', 'ASC');
    } else if (value === 'title-asc') {
      setSort('title', 'ASC');
    } else if (value === 'title-desc') {
      setSort('title', 'DESC');
    }
  };

  return (
    <div className="task-filter-panel glass-panel flex justify-between align-center gap-3">
      {/* Search Input */}
      <div className="search-wrapper">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="search-icon">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          className="search-input"
          placeholder="Search by title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Tabs Filter */}
      <div className="filter-tabs-wrapper flex">
        {statusOptions.map((status) => (
          <button
            key={status}
            className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Sort Selector */}
      <div className="sort-wrapper flex align-center gap-1">
        <label className="sort-label">Sort:</label>
        <select 
          className="sort-select" 
          value={`${sortBy}-${sortOrder}`} 
          onChange={handleSortChange}
        >
          <option value="created_at-DESC">Newest First</option>
          <option value="created_at-ASC">Oldest First</option>
          <option value="title-ASC">Title: A-Z</option>
          <option value="title-DESC">Title: Z-A</option>
        </select>
      </div>
    </div>
  );
}
