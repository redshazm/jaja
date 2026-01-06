const { UserService } = require('../services/user.service');

class UserController {
  constructor() {
    this.userService = new UserService();
  }

  getMe = async (req, res) => {
    try {
      const { userId, tenantId } = req.user;
      const user = await this.userService.getUserById(userId, tenantId);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Remove sensitive data before sending
      const { tenant_id, ...safeUser } = user;

      return res.status(200).json(safeUser);
    } catch (error) {
      console.error('Error getting user profile:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  };

  updateMe = async (req, res) => {
    try {
      const { userId, tenantId } = req.user;
      const payload = req.body;

      // Basic validation (can be more robust with a validation library)
      const allowedUpdates = ['name', 'phone'];
      const updates = Object.keys(payload).filter(key => allowedUpdates.includes(key));

      if (updates.length === 0) {
        return res.status(400).json({ message: 'No valid fields to update' });
      }

      const updatedUser = await this.userService.updateUser(userId, tenantId, payload);

      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found or update failed' });
      }

      // Remove sensitive data before sending
      const { tenant_id, ...safeUser } = updatedUser;

      return res.status(200).json(safeUser);
    } catch (error) {
      console.error('Error updating user profile:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  };

  getReferrals = async (req, res) => {
    try {
      const { userId, tenantId } = req.user;
      const referrals = await this.userService.getReferrals(userId, tenantId);

      return res.status(200).json(referrals);
    } catch (error) {
      console.error('Error getting referrals:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  };
}

module.exports = { UserController };
