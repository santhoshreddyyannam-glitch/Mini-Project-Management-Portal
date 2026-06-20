import React, { useState } from 'react';
import './TaskCard.css';

export default function TaskCard({ task, onStatusChange, onDelete }) {
  const { id, title, description, status, created_at } = task;
  const [loadingAction, setLoadingAction] = useState(null); // 'status' or 'delete'

  const handleStatusUpdate = async (newStatus) => {
    setLoadingAction('status');
    await onStatusChange(id, newStatus);
    setLoadingAction(null);
  };

  const handleDeleteClick = async () => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      setLoadingAction('delete');
      await onDelete(id);
      setLoadingAction(null);
    }
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'Pending':
        return <span className="badge badge-pending">Pending</span>;
      case 'In Progress':
        return <span className="badge badge-in-progress">In Progress</span>;
      case 'Completed':
        return <span className="badge badge-completed">Completed</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="task-card glass-panel glass-panel-hover fade-in">
      <div className="task-card-header flex justify-between align-center">
        {getStatusBadge()}
        <span className="task-date">{formatDate(created_at)}</span>
      </div>

      <div className="task-card-body">
        <h3 className="task-title" title={title}>{title}</h3>
        <p className="task-desc">{description}</p>
      </div>

      <div className="task-card-actions flex gap-2">
        {status === 'Pending' && (
          <button
            className="btn btn-secondary btn-action"
            onClick={() => handleStatusUpdate('In Progress')}
            disabled={loadingAction !== null}
          >
            {loadingAction === 'status' ? '...' : '▶ Start'}
          </button>
        )}

        {status !== 'Completed' && (
          <button
            className="btn btn-success btn-action"
            onClick={() => handleStatusUpdate('Completed')}
            disabled={loadingAction !== null}
          >
            {loadingAction === 'status' ? '...' : '✓ Complete'}
          </button>
        )}

        <button
          className="btn btn-danger btn-action btn-delete"
          onClick={handleDeleteClick}
          disabled={loadingAction !== null}
          title="Delete Task"
        >
          {loadingAction === 'delete' ? '...' : '🗑 Delete'}
        </button>
      </div>
    </div>
  );
}
