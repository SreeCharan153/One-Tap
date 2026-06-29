export type Settings = {
  cigarettesPerDay: number;
  unitPrice: number;
  pricePerPack: number | null;
  cigarettesPerPack: number;
  currency: string;
  dailyGoal: number;
  onboardingDate: string;
  notificationsEnabled: boolean;
  widgetEnabled: boolean;
  theme: 'system' | 'dark' | 'light';
};

export type CigaretteLog = {
  id: string;
  timestamp: number;
  date: string;
  time: string;
  price: number;
  dailyCount: number;
};

export type Challenge = {
  id: string;
  targetPerDay: number;
  startsOn: string;
  endsOn: string | null;
  completed: boolean;
};

export type DailyAggregate = {
  date: string;
  count: number;
  spent: number;
  saved: number;
};

export type DashboardSnapshot = {
  todayCount: number;
  todaySpent: number;
  todaySaved: number;
  currentStreak: number;
  longestStreak: number;
  averagePerDay: number;
  totalCigarettes: number;
  longestSmokeFreeMinutes: number;
  reductionPercentage: number;
  daily: DailyAggregate[];
  hourly: number[];
};
