import React from 'react';
import './Stats.css';

export default function Stats({ stats }) {
  const { total = 0, pending = 0, inProgress = 0, completed = 0 } = stats || {};

  const statItems = [
    {
      title: 'Total Tasks',
      value: total,
      type: 'all',
      color: 'var(--primary)',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stat-icon">
          <path d="M12 20h9"></path>
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
        </svg>
      )
    },
    {
      title: 'Pending',
      value: pending,
      type: 'pending',
      color: 'var(--warning)',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stat-icon">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
      )
    },
    {
      title: 'In Progress',
      value: inProgress,
      type: 'progress',
      color: 'var(--info)',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stat-icon">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
        </svg>
      )
    },
    {
      title: 'Completed',
      value: completed,
      type: 'completed',
      color: 'var(--success)',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stat-icon">
          <path d="M20 6 9 17l-5-5"></path>
        </svg>
      )
    }
  ];

  return (
    <div className="stats-grid grid gap-3">
      {statItems.map((item, idx) => (
        <div key={idx} className={`stat-card glass-panel glass-panel-hover stat-${item.type}`}>
          <div className="stat-header flex justify-between align-center">
            <span className="stat-title">{item.title}</span>
            <div className="stat-icon-wrapper" style={{ color: item.color }}>
              {item.icon}
            </div>
          </div>
          <div className="stat-body">
            <span className="stat-value">{item.value}</span>
          </div>
          <div className="stat-footer-bar" style={{ backgroundColor: item.color }}></div>
        </div>
      ))}
    </div>
  );
}
