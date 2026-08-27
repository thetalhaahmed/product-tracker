const { v4: uuidv4 } = require("uuid");
const { NOTIFICATION_RETENTION_DAYS } = require("../constants");
const notificationRepository = require("../repositories/notificationRepository");
const { nowIso } = require("../utils/time");

function pruneOldNotifications() {
  const notifications = notificationRepository.listNotifications();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - NOTIFICATION_RETENTION_DAYS);
  const filtered = notifications.filter(
    (item) => new Date(item.createdAt).getTime() >= cutoff.getTime()
  );
  if (filtered.length !== notifications.length) {
    notificationRepository.saveNotifications(filtered);
  }
}

function createNotification({
  productId,
  type,
  message,
  relatedEntityType,
  relatedEntityId,
  actorId,
  recipientRole = "all"
}) {
  pruneOldNotifications();
  return notificationRepository.createNotification({
    id: uuidv4(),
    productId,
    type,
    message,
    relatedEntityType,
    relatedEntityId,
    actorId,
    recipientRole,
    createdAt: nowIso(),
    readBy: []
  });
}

function listNotificationsForUser(user) {
  pruneOldNotifications();
  const notifications = notificationRepository.listNotifications();
  return notifications
    .filter((item) => item.recipientRole === "all" || (item.recipientRole === "admin" && user.role === "admin"))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function markAsRead(notificationId, userId) {
  return notificationRepository.updateNotification(notificationId, (item) => {
    if (!item.readBy.includes(userId)) {
      return { ...item, readBy: [...item.readBy, userId] };
    }
    return item;
  });
}

function markAllAsReadForUser(user) {
  const notifications = listNotificationsForUser(user);
  const all = notificationRepository.listNotifications();
  const ids = new Set(notifications.map((item) => item.id));
  const updated = all.map((item) => {
    if (!ids.has(item.id)) {
      return item;
    }
    if (item.readBy.includes(user.id)) {
      return item;
    }
    return { ...item, readBy: [...item.readBy, user.id] };
  });
  notificationRepository.saveNotifications(updated);
}

module.exports = {
  createNotification,
  listNotificationsForUser,
  markAsRead,
  markAllAsReadForUser,
  pruneOldNotifications
};
