const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./user.model');

const Note = sequelize.define(
  'Note',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: ''
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' }
    },
    tags: {
      type: DataTypes.STRING,
      allowNull: true
    },
    color: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '#378ADD'
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_draft: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    // --- Share feature ---
    share_token: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    },
    is_shared: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    share_permission: {
      type: DataTypes.ENUM('view', 'edit'),
      defaultValue: 'view'
    },
    share_expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: 'notes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
);

User.hasMany(Note, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Note.belongsTo(User, { foreignKey: 'user_id' });

module.exports = Note;
