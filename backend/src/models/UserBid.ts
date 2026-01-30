import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// UserBid attributes interface
export interface UserBidAttributes {
  id: number;
  userId: number;
  bidId: number;
  amount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// UserBid creation attributes
export interface UserBidCreationAttributes extends Optional<UserBidAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// UserBid model class
class UserBid extends Model<UserBidAttributes, UserBidCreationAttributes> implements UserBidAttributes {
  public id!: number;
  public userId!: number;
  public bidId!: number;
  public amount!: number;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Association methods will be added by Sequelize
  public readonly user?: any;
  public readonly bid?: any;
  public readonly bidHistories?: any[];
}

// Initialize UserBid model
UserBid.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    bidId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'bids',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Amount must be a valid decimal number' },
        min: { args: [0.01], msg: 'Amount must be greater than 0' },
      },
    },
  },
  {
    sequelize,
    tableName: 'user_bids',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['bid_id'] },
      { fields: ['amount'] },
      { unique: true, fields: ['user_id', 'bid_id'] }, // One user can have only one active bid per auction
    ],
  }
);

export default UserBid;
