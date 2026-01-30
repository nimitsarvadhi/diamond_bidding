import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Diamond attributes interface
export interface DiamondAttributes {
  id: number;
  name: string;
  basePrice: number;
  description?: string;
  carat?: number;
  color?: string;
  clarity?: string;
  cut?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Diamond creation attributes
export interface DiamondCreationAttributes extends Optional<DiamondAttributes, 'id' | 'description' | 'carat' | 'color' | 'clarity' | 'cut' | 'imageUrl' | 'isActive' | 'createdAt' | 'updatedAt'> {}

// Diamond model class
class Diamond extends Model<DiamondAttributes, DiamondCreationAttributes> implements DiamondAttributes {
  public id!: number;
  public name!: string;
  public basePrice!: number;
  public description?: string;
  public carat?: number;
  public color?: string;
  public clarity?: string;
  public cut?: string;
  public imageUrl?: string;
  public isActive!: boolean;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Association methods will be added by Sequelize
  public readonly bids?: any[];
}

// Initialize Diamond model
Diamond.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Diamond name is required' },
        len: { args: [2, 200], msg: 'Name must be between 2 and 200 characters' },
      },
    },
    basePrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Base price must be a valid decimal number' },
        min: { args: [0], msg: 'Base price must be a positive number' },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    carat: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: { args: [0], msg: 'Carat must be a positive number' },
      },
    },
    color: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    clarity: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    cut: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    imageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'diamonds',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['name'] },
      { fields: ['base_price'] },
      { fields: ['is_active'] },
    ],
  }
);

export default Diamond;
