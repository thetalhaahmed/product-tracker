const { notificationsPath } = require("./paths");
const { readJson, writeJson } = require("../utils/storage");

function listNotifications() {
  return readJson(notificationsPath, []);
}

function saveNotifications(notifications) {
  writeJson(notificationsPath, notifications);
}

function createNotification(notification) {
  const notifications = listNotifications();
  notifications.push(notification);
  saveNotifications(notifications);
  return notification;
}

function updateNotification(id, updater) {
  const notifications = listNotifications();
  const index = notifications.findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }
  notifications[index] = updater(notifications[index]);
  saveNotifications(notifications);
  return notifications[index];
}

module.exports = {
  listNotifications,
  saveNotifications,
  createNotification,
  updateNotification
};
