import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskService } from '../services/api';
import './AddTask.css';

export default function AddTask({ addToast }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [loading, setLoading] = useState(false);

  // Field validations
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!title.trim()) {
      newErrors.title = 'Task Title is required.';
    }
    if (!description.trim()) {
      newErrors.description = 'Description is required.';
    } else if (description.trim().length < 20) {
      newErrors.description = 'Description must be at least 20 characters long.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const data = await taskService.createTask({
        title: title.trim(),
        description: description.trim(),
        status
      });
      addToast(data.message || 'Task created successfully!', 'success');
      navigate('/');
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to create task.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-task-page container fade-in flex justify-center align-center">
      <div className="form-container glass-panel">
        <div className="form-header">
          <h2>Create New Task</h2>
          <p>Add a new milestone or action item to your project board</p>
        </div>

        <form onSubmit={handleSubmit} className="task-form flex flex-column gap-3">
          {/* Title field */}
          <div className="form-group flex flex-column gap-1">
            <label className="form-label">Task Title</label>
            <input
              type="text"
              className={`input-field ${errors.title ? 'input-error' : ''}`}
              placeholder="e.g. Build Login Component"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
            />
            {errors.title && <span className="error-text">{errors.title}</span>}
          </div>

          {/* Description field */}
          <div className="form-group flex flex-column gap-1">
            <label className="form-label">
              Description <span className="char-indicator">({description.length}/20 min)</span>
            </label>
            <textarea
              className={`input-field textarea-field ${errors.description ? 'input-error' : ''}`}
              rows="5"
              placeholder="Provide a detailed description of the task requirements (min 20 characters)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            />
            {errors.description && <span className="error-text">{errors.description}</span>}
          </div>

          {/* Status field */}
          <div className="form-group flex flex-column gap-1">
            <label className="form-label">Initial Status</label>
            <select
              className="input-field select-field"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={loading}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>

          {/* Actions */}
          <div className="form-actions flex justify-between gap-2">
            <button
              type="button"
              className="btn btn-secondary flex-1"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
