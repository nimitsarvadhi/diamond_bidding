export const STORAGE_KEYS = {
  TOKEN: 'diamond_bidding_token',
  USER: 'diamond_bidding_user',
} as const;

export const ROUTES = {
  LOGIN: '/login',
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    CREATE_DIAMOND: '/admin/diamonds/create',
    CREATE_BID: '/admin/bids/create',
    MONITOR_BIDS: '/admin/bids/monitor',
    DECLARE_WINNER: '/admin/bids/declare-winner',
    ROOT: '/admin',
  },
  USER: {
    DASHBOARD: '/user/dashboard',
    ACTIVE_BIDS: '/user/active-bids',
    MY_BIDS: '/user/my-bids',
    BID_DETAIL: (id: number) => `/user/bids/${id}`,
    ROOT: '/user',
  },
} as const;
