import React, { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/api';
import Stats from '../components/Stats';
import TaskFilter from '../components/TaskFilter';
import TaskCard from '../components/TaskCard';
import './Dashboard.css';

export default function Dashboard({ addToast }) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  // Filters & Sorting state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 6; // Display 6 tasks per page in grid

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset page when status filter changes
  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  // Load stats and tasks
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch tasks
      const data = await taskService.getTasks({
        search: debouncedSearch,
        status: statusFilter,
        sortBy,
        sortOrder,
        page,
        limit
      });
      setTasks(data.tasks);
      setTotalPages(data.pagination.totalPages);

      // 2. Fetch stats
      const statsData = await taskService.getStats();
      setStats(statsData);
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to fetch task dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, sortBy, sortOrder, page, addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle status update
  const handleStatusChange = async (id, newStatus) => {
    try {
      const data = await taskService.updateTaskStatus(id, newStatus);
      addToast(data.message || 'Task status updated!', 'success');
      // Reload lists and statistics
      fetchData();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to update task status', 'error');
    }
  };

  // Handle delete task
  const handleDelete = async (id) => {
    try {
      const data = await taskService.deleteTask(id);
      addToast(data.message || 'Task deleted successfully!', 'success');
      // Reload lists and statistics
      fetchData();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to delete task', 'error');
    }
  };

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
    setPage(1);
  };

  return (
    <div className="dashboard-page container fade-in">
      <header className="dashboard-header flex justify-between align-center">
        <div>
          <h1 className="dashboard-title">Workspace Dashboard</h1>
          <p className="dashboard-subtitle">Monitor and update your ongoing project deliverables</p>
        </div>
      </header>

      {/* Stats Summary cards */}
      <Stats stats={stats} />

      {/* Filter and Search Panel */}
      <TaskFilter
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        sortBy={sortBy}
        sortOrder={sortOrder}
        setSort={handleSort}
      />

      {/* Loading state / Grid */}
      {loading && tasks.length === 0 ? (
        <div className="full-page-loader">
          <div className="spinner"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state glass-panel text-center flex flex-column align-center justify-center gap-2">
          <div className="empty-icon-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="empty-icon">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="9" y1="15" x2="15" y2="15"></line>
              <line x1="9" y1="19" x2="15" y2="19"></line>
              <line x1="9" y1="11" x2="10" y2="11"></line>
            </svg>
          </div>
          <h3>No Tasks Found</h3>
          <p>
            {debouncedSearch || statusFilter !== 'All'
              ? 'Try modifying your filters or search query.'
              : "You don't have any tasks scheduled yet. Start by creating a task!"}
          </p>
        </div>
      ) : (
        <>
          <div className="tasks-grid grid gap-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pagination flex justify-center align-center gap-2">
              <button
                className="btn btn-secondary btn-pagination"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ◀ Prev
              </button>
              <span className="pagination-info">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                className="btn btn-secondary btn-pagination"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next ▶
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
