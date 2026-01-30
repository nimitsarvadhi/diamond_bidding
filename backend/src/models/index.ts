import sequelize from '../config/database';

// Import all models
import User from './User';
import Diamond from './Diamond';
import Bid from './Bid';
import UserBid from './UserBid';
import BidHistory from './BidHistory';
import Result from './Result';

// ============================================
// Define Associations
// ============================================

// Diamond <-> Bid (One-to-Many)
// One Diamond can have multiple Bids (auctions)
Diamond.hasMany(Bid, {
  foreignKey: 'diamondId',
  as: 'bids',
});
Bid.belongsTo(Diamond, {
  foreignKey: 'diamondId',
  as: 'diamond',
});

// User <-> UserBid (One-to-Many)
// One User can place multiple UserBids
User.hasMany(UserBid, {
  foreignKey: 'userId',
  as: 'userBids',
});
UserBid.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Bid <-> UserBid (One-to-Many)
// One Bid (auction) can have multiple UserBids
Bid.hasMany(UserBid, {
  foreignKey: 'bidId',
  as: 'userBids',
});
UserBid.belongsTo(Bid, {
  foreignKey: 'bidId',
  as: 'bid',
});

// UserBid <-> BidHistory (One-to-Many)
// One UserBid can have multiple BidHistory entries (edits)
UserBid.hasMany(BidHistory, {
  foreignKey: 'userBidId',
  as: 'bidHistories',
});
BidHistory.belongsTo(UserBid, {
  foreignKey: 'userBidId',
  as: 'userBid',
});

// Bid <-> Result (One-to-One)
// One Bid has one Result (winner announcement)
Bid.hasOne(Result, {
  foreignKey: 'bidId',
  as: 'result',
});
Result.belongsTo(Bid, {
  foreignKey: 'bidId',
  as: 'bid',
});

// User <-> Result (One-to-Many)
// One User can win multiple Results
User.hasMany(Result, {
  foreignKey: 'winnerUserId',
  as: 'wonResults',
});
Result.belongsTo(User, {
  foreignKey: 'winnerUserId',
  as: 'winner',
});

// ============================================
// Export all models and sequelize instance
// ============================================

export {
  sequelize,
  User,
  Diamond,
  Bid,
  UserBid,
  BidHistory,
  Result,
};

// Export model types
export type { UserAttributes, UserCreationAttributes } from './User';
export type { DiamondAttributes, DiamondCreationAttributes } from './Diamond';
export type { BidAttributes, BidCreationAttributes } from './Bid';
export type { UserBidAttributes, UserBidCreationAttributes } from './UserBid';
export type { BidHistoryAttributes, BidHistoryCreationAttributes } from './BidHistory';
export type { ResultAttributes, ResultCreationAttributes } from './Result';

// Default export with all models
const db = {
  sequelize,
  User,
  Diamond,
  Bid,
  UserBid,
  BidHistory,
  Result,
};

export default db;
