const { getPool } = require('../config/db');

const TaskModel = {
  async createTask(title, description, status, userId) {
    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)',
      [title, description, status || 'Pending', userId]
    );
    return { id: result.insertId, title, description, status: status || 'Pending', user_id: userId };
  },

  async getTasks({ userId, search, status, sortBy = 'created_at', sortOrder = 'DESC', limit = 10, offset = 0 }) {
    const pool = getPool();
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam);
    }

    if (status && status !== 'All') {
      query += ' AND status = ?';
      params.push(status);
    }

    // Sanitize sort columns to avoid SQL injection
    const allowedSortColumns = ['created_at', 'title', 'status'];
    const finalSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const finalSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${finalSortBy} ${finalSortOrder}`;

    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async getTaskCount({ userId, search, status }) {
    const pool = getPool();
    let query = 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam);
    }

    if (status && status !== 'All') {
      query += ' AND status = ?';
      params.push(status);
    }

    const [rows] = await pool.query(query, params);
    return rows[0].count;
  },

  async getTaskStats(userId) {
    const pool = getPool();
    const query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed
      FROM tasks 
      WHERE user_id = ?
    `;
    const [rows] = await pool.query(query, [userId]);
    const stats = rows[0];
    return {
      total: Number(stats.total) || 0,
      pending: Number(stats.pending) || 0,
      inProgress: Number(stats.inProgress) || 0,
      completed: Number(stats.completed) || 0,
    };
  },

  async findByIdAndUser(id, userId) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return rows[0];
  },

  async updateTaskStatus(id, userId, status) {
    const pool = getPool();
    const [result] = await pool.query(
      'UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?',
      [status, id, userId]
    );
    return result.affectedRows > 0;
  },

  async deleteTask(id, userId) {
    const pool = getPool();
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows > 0;
  }
};

module.exports = TaskModel;
