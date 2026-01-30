import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import { BidStatus } from '../types';

// Bid attributes interface
export interface BidAttributes {
  id: number;
  diamondId: number;
  baseBidPrice: number;
  startTime: Date;
  endTime: Date;
  status: BidStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

// Bid creation attributes
export interface BidCreationAttributes extends Optional<BidAttributes, 'id' | 'status' | 'createdAt' | 'updatedAt'> {}

// Bid model class
class Bid extends Model<BidAttributes, BidCreationAttributes> implements BidAttributes {
  public id!: number;
  public diamondId!: number;
  public baseBidPrice!: number;
  public startTime!: Date;
  public endTime!: Date;
  public status!: BidStatus;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Association methods will be added by Sequelize
  public readonly diamond?: any;
  public readonly userBids?: any[];
  public readonly result?: any;
}

// Initialize Bid model
Bid.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    diamondId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'diamonds',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    baseBidPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Base bid price must be a valid decimal number' },
        min: { args: [0], msg: 'Base bid price must be a positive number' },
      },
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: {
        isDate: { msg: 'Start time must be a valid date', args: true },
      },
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: {
        isDate: { msg: 'End time must be a valid date', args: true },
      },
    },
    status: {
      type: DataTypes.ENUM(...Object.values(BidStatus)),
      allowNull: false,
      defaultValue: BidStatus.DRAFT,
    },
  },
  {
    sequelize,
    tableName: 'bids',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['diamond_id'] },
      { fields: ['status'] },
      { fields: ['start_time'] },
      { fields: ['end_time'] },
    ],
  }
);

export default Bid;
