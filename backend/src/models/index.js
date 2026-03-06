const User = require('./User');
const Task = require('./Task');

// Define associations
User.hasMany(Task, { foreignKey: 'createdBy', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

module.exports = { User, Task };
