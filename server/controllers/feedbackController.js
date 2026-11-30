const pool = require('../config/db');
const { successResponse, errorResponse } = require('../utils/responseHelper');

/**
 * Public: Customer submits feedback from footer or storefront
 * POST /api/feedbacks
 */
async function createFeedback(req, res, next) {
  try {
    const {
      customer_name,
      customer_phone,
      customer_email,
      rating = 5,
      feedback_type = 'general',
      message
    } = req.body;

    if (!customer_name || !customer_name.trim()) {
      return errorResponse(res, 'Name is required', 400);
    }

    if (!message || !message.trim()) {
      return errorResponse(res, 'Feedback message is required', 400);
    }

    const numRating = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));

    const [result] = await pool.execute(
      `INSERT INTO customer_feedbacks 
        (customer_name, customer_phone, customer_email, rating, feedback_type, message, status)
       VALUES (?, ?, ?, ?, ?, ?, 'unread')`,
      [
        customer_name.trim(),
        customer_phone ? customer_phone.trim() : null,
        customer_email ? customer_email.trim() : null,
        numRating,
        feedback_type ? feedback_type.trim() : 'general',
        message.trim()
      ]
    );

    return successResponse(
      res,
      {
        id: result.insertId,
        message: 'Thank you! Your feedback has been received successfully'
      },
      201
    );
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Get all customer feedbacks with filtering, search and pagination
 * GET /api/admin/feedbacks
 */
async function getAdminFeedbacks(req, res, next) {
  try {
    const {
      search,
      status,
      rating,
      page = 1,
      limit = 15
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (rating && !isNaN(rating)) {
      conditions.push('rating = ?');
      params.push(parseInt(rating, 10));
    }

    if (search && search.trim()) {
      conditions.push('(customer_name LIKE ? OR customer_phone LIKE ? OR message LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM customer_feedbacks ${whereClause}`,
      params
    );
    const total = countRows[0]?.total || 0;

    const sql = `
      SELECT * FROM customer_feedbacks
      ${whereClause}
      ORDER BY 
        CASE WHEN status = 'unread' THEN 0 ELSE 1 END,
        created_at DESC
      LIMIT ${limitNum} OFFSET ${offset}
    `;

    const [rows] = await pool.execute(sql, params);

    // Summary stats
    const [statsRows] = await pool.query(`
      SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) AS unread,
        SUM(CASE WHEN status = 'reviewed' THEN 1 ELSE 0 END) AS reviewed,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
        ROUND(AVG(rating), 1) AS avg_rating
      FROM customer_feedbacks
    `);

    return successResponse(res, {
      feedbacks: rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      },
      stats: {
        total: statsRows[0]?.total || 0,
        unread: statsRows[0]?.unread || 0,
        reviewed: statsRows[0]?.reviewed || 0,
        resolved: statsRows[0]?.resolved || 0,
        averageRating: statsRows[0]?.avg_rating || 5.0
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Update feedback status
 * PUT /api/admin/feedbacks/:id/status
 */
async function updateFeedbackStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ['unread', 'reviewed', 'resolved'];
    if (!status || !allowed.includes(status)) {
      return errorResponse(res, `Invalid status. Must be one of: ${allowed.join(', ')}`, 400);
    }

    const [result] = await pool.execute(
      'UPDATE customer_feedbacks SET status = ? WHERE id = ?',
      [status, parseInt(id, 10)]
    );

    if (result.affectedRows === 0) {
      return errorResponse(res, 'Feedback not found', 404);
    }

    return successResponse(res, { message: 'Feedback status updated' });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Delete single feedback
 * DELETE /api/admin/feedbacks/:id
 */
async function deleteFeedback(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute('DELETE FROM customer_feedbacks WHERE id = ?', [parseInt(id, 10)]);

    if (result.affectedRows === 0) {
      return errorResponse(res, 'Feedback not found', 404);
    }

    return successResponse(res, { message: 'Feedback deleted successfully' });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Bulk delete feedbacks
 * POST /api/admin/feedbacks/bulk-delete
 */
async function bulkDeleteFeedbacks(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return errorResponse(res, 'Array of IDs is required', 400);
    }

    const placeholders = ids.map(() => '?').join(',');
    const [result] = await pool.query(
      `DELETE FROM customer_feedbacks WHERE id IN (${placeholders})`,
      ids.map((id) => parseInt(id, 10))
    );

    return successResponse(res, {
      message: `${result.affectedRows} feedbacks deleted successfully`,
      deletedCount: result.affectedRows
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createFeedback,
  getAdminFeedbacks,
  updateFeedbackStatus,
  deleteFeedback,
  bulkDeleteFeedbacks
};
