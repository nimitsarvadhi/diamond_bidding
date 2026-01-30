import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Result attributes interface
export interface ResultAttributes {
  id: number;
  bidId: number;
  winnerUserId: number;
  winningAmount: number;
  announcedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// Result creation attributes
export interface ResultCreationAttributes extends Optional<ResultAttributes, 'id' | 'announcedAt' | 'createdAt' | 'updatedAt'> {}

// Result model class
class Result extends Model<ResultAttributes, ResultCreationAttributes> implements ResultAttributes {
  public id!: number;
  public bidId!: number;
  public winnerUserId!: number;
  public winningAmount!: number;
  public announcedAt!: Date;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Association methods will be added by Sequelize
  public readonly bid?: any;
  public readonly winner?: any;
}

// Initialize Result model
Result.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    bidId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true, // One result per bid
      references: {
        model: 'bids',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    winnerUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    winningAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Winning amount must be a valid decimal number' },
        min: { args: [0.01], msg: 'Winning amount must be greater than 0' },
      },
    },
    announcedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'results',
    timestamps: true,
    underscored: true,
    indexes: [
      { unique: true, fields: ['bid_id'] },
      { fields: ['winner_user_id'] },
      { fields: ['announced_at'] },
    ],
  }
);

export default Result;
