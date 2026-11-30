const pool = require('../config/db');
const { successResponse, errorResponse } = require('../utils/responseHelper');

/**
 * Public: Customer requests notification when an out-of-stock product is restocked
 * POST /api/stock-notifications
 */
async function createNotification(req, res, next) {
  try {
    const {
      product_id,
      product_name,
      customer_name,
      customer_phone,
      customer_email,
      notes,
      user_id
    } = req.body;

    if (!product_name || !customer_name || !customer_phone) {
      return errorResponse(res, 'Product name, customer name, and mobile number are required', 400);
    }

    const cleanPhone = customer_phone.trim();
    if (cleanPhone.replace(/[^0-9]/g, '').length < 10) {
      return errorResponse(res, 'Please provide a valid 10-digit mobile number', 400);
    }

    const [result] = await pool.execute(
      `INSERT INTO stock_notifications 
        (product_id, product_name, customer_name, customer_phone, customer_email, user_id, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        product_id ? parseInt(product_id, 10) : null,
        product_name.trim(),
        customer_name.trim(),
        cleanPhone,
        customer_email ? customer_email.trim() : null,
        user_id ? parseInt(user_id, 10) : null,
        notes ? notes.trim() : null
      ]
    );

    return successResponse(
      res,
      {
        id: result.insertId,
        message: 'Stock restock notification request registered successfully'
      },
      201
    );
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Get all stock restock notification requests with filtering and pagination
 * GET /api/admin/stock-notifications
 */
async function getAdminNotifications(req, res, next) {
  try {
    const {
      search,
      status,
      page = 1,
      limit = 15
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('sn.status = ?');
      params.push(status);
    }

    if (search && search.trim()) {
      conditions.push('(sn.customer_name LIKE ? OR sn.customer_phone LIKE ? OR sn.product_name LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total count for pagination
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM stock_notifications sn ${whereClause}`,
      params
    );
    const total = countRows[0]?.total || 0;

    // Fetch items with product image if available
    const sql = `
      SELECT 
        sn.*,
        p.price,
        p.discount_price,
        p.stock_quantity AS current_stock,
        (SELECT image_url FROM product_images WHERE product_id = sn.product_id ORDER BY is_primary DESC, id ASC LIMIT 1) AS product_image
      FROM stock_notifications sn
      LEFT JOIN products p ON sn.product_id = p.id
      ${whereClause}
      ORDER BY 
        CASE WHEN sn.status = 'pending' THEN 0 ELSE 1 END,
        sn.created_at DESC
      LIMIT ${limitNum} OFFSET ${offset}
    `;

    const [rows] = await pool.execute(sql, params);

    // Global counts by status for tabs
    const [statusStats] = await pool.query(`
      SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) AS contacted,
        SUM(CASE WHEN status = 'restocked' THEN 1 ELSE 0 END) AS restocked
      FROM stock_notifications
    `);

    return successResponse(res, {
      notifications: rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      },
      stats: {
        total: statusStats[0]?.total || 0,
        pending: statusStats[0]?.pending || 0,
        contacted: statusStats[0]?.contacted || 0,
        restocked: statusStats[0]?.restocked || 0
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Update stock notification status
 * PUT /api/admin/stock-notifications/:id/status
 */
async function updateNotificationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const allowed = ['pending', 'contacted', 'restocked', 'cancelled'];
    if (!status || !allowed.includes(status)) {
      return errorResponse(res, `Invalid status. Must be one of: ${allowed.join(', ')}`, 400);
    }

    const updates = ['status = ?'];
    const params = [status];

    if (notes !== undefined) {
      updates.push('notes = ?');
      params.push(notes);
    }

    params.push(parseInt(id, 10));

    const [result] = await pool.execute(
      `UPDATE stock_notifications SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return errorResponse(res, 'Stock notification request not found', 404);
    }

    return successResponse(res, { message: 'Status updated successfully' });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Delete single notification request
 * DELETE /api/admin/stock-notifications/:id
 */
async function deleteNotification(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute('DELETE FROM stock_notifications WHERE id = ?', [parseInt(id, 10)]);

    if (result.affectedRows === 0) {
      return errorResponse(res, 'Stock notification request not found', 404);
    }

    return successResponse(res, { message: 'Stock notification request deleted' });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Bulk delete notification requests
 * POST /api/admin/stock-notifications/bulk-delete
 */
async function bulkDeleteNotifications(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return errorResponse(res, 'Array of IDs is required', 400);
    }

    const placeholders = ids.map(() => '?').join(',');
    const [result] = await pool.query(
      `DELETE FROM stock_notifications WHERE id IN (${placeholders})`,
      ids.map((id) => parseInt(id, 10))
    );

    return successResponse(res, {
      message: `${result.affectedRows} notification requests deleted successfully`,
      deletedCount: result.affectedRows
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createNotification,
  getAdminNotifications,
  updateNotificationStatus,
  deleteNotification,
  bulkDeleteNotifications
};
