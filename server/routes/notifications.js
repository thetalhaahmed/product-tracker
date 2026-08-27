const express = require("express");
const notificationService = require("../services/notificationService");

const router = express.Router();

router.get("/", (req, res) => {
  const notifications = notificationService.listNotificationsForUser(req.user);
  return res.json({
    unreadCount: notifications.filter((item) => !item.readBy.includes(req.user.id)).length,
    items: notifications
  });
});

router.put("/:id/read", (req, res) => {
  const updated = notificationService.markAsRead(req.params.id, req.user.id);
  if (!updated) {
    return res.status(404).json({ error: "Notification not found." });
  }
  return res.json(updated);
});

router.put("/read-all", (req, res) => {
  notificationService.markAllAsReadForUser(req.user);
  return res.status(204).send();
});

module.exports = router;
