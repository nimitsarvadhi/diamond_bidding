import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// BidHistory attributes interface
export interface BidHistoryAttributes {
  id: number;
  userBidId: number;
  previousAmount: number;
  newAmount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// BidHistory creation attributes
export interface BidHistoryCreationAttributes extends Optional<BidHistoryAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// BidHistory model class
class BidHistory extends Model<BidHistoryAttributes, BidHistoryCreationAttributes> implements BidHistoryAttributes {
  public id!: number;
  public userBidId!: number;
  public previousAmount!: number;
  public newAmount!: number;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Association methods will be added by Sequelize
  public readonly userBid?: any;
}

// Initialize BidHistory model
BidHistory.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userBidId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'user_bids',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    previousAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Previous amount must be a valid decimal number' },
        min: { args: [0], msg: 'Previous amount must be a positive number' },
      },
    },
    newAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'New amount must be a valid decimal number' },
        min: { args: [0.01], msg: 'New amount must be greater than 0' },
      },
    },
  },
  {
    sequelize,
    tableName: 'bid_histories',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_bid_id'] },
      { fields: ['created_at'] },
    ],
  }
);

export default BidHistory;
