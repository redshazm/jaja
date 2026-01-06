const { queryPublic, queryWithTenant } = require('../config/database');

class UserService {
  async getUserById(userId, tenantId) {
    const sql = `
      SELECT id, email, name, phone, tenant_id, role, status, commission_rate
      FROM users
      WHERE id = $1 AND tenant_id = $2
    `;
    const { rows } = await queryPublic(sql, [userId, tenantId]);
    return rows[0] || null;
  }

  async updateUser(userId, tenantId, payload) {
    const fields = Object.keys(payload)
      .map((key, index) => `${key} = $${index + 3}`)
      .join(', ');

    if (fields.length === 0) {
      return this.getUserById(userId, tenantId);
    }

    const values = Object.values(payload);
    const sql = `
      UPDATE users
      SET ${fields}
      WHERE id = $1 AND tenant_id = $2
      RETURNING id, email, name, phone, tenant_id, role, status, commission_rate
    `;
    const { rows } = await queryPublic(sql, [userId, tenantId, ...values]);
    return rows[0] || null;
  }

  async getReferrals(userId, tenantId) {
    const sql = `
      SELECT
        r.referred_user_id AS id,
        r.status,
        r.created_at,
        r.converted_at,
        u.status AS user_status
      FROM referrals r
      LEFT JOIN users u ON u.id = r.referred_user_id
      WHERE r.referrer_id = $1
    `;
    const { rows } = await queryWithTenant(tenantId, sql, [userId]);

    return rows.map(row => ({
      id: row.id,
      status: row.status,
      createdAt: row.created_at,
      convertedAt: row.converted_at,
      userStatus: row.user_status,
    }));
  }
}

module.exports = { UserService };
