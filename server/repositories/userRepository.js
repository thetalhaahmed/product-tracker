const { usersPath } = require("./paths");
const { readJson, writeJson } = require("../utils/storage");

function listUsers() {
  return readJson(usersPath, []);
}

function findUserByEmail(email) {
  return listUsers().find((user) => user.email.toLowerCase() === String(email).toLowerCase());
}

function findUserById(id) {
  return listUsers().find((user) => user.id === id);
}

function saveUsers(users) {
  writeJson(usersPath, users);
}

function createUser(user) {
  const users = listUsers();
  users.push(user);
  saveUsers(users);
  return user;
}

function updateUserRole(id, role) {
  const users = listUsers();
  const index = users.findIndex((user) => user.id === id);
  if (index < 0) {
    return null;
  }
  users[index] = { ...users[index], role };
  saveUsers(users);
  return users[index];
}

module.exports = {
  listUsers,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserRole
};
