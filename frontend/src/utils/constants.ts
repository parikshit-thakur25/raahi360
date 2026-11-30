export const APP_NAME = 'Raahi360';
export const TAGLINE = 'Know Your Destination Before You Go.';

export const ALL_INDIAN_STATES = [
  'Uttarakhand',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Ladakh',
  'Rajasthan',
  'Kerala',
  'Goa',
  'Karnataka',
  'Tamil Nadu',
  'Maharashtra',
  'Uttar Pradesh',
  'Punjab',
  'West Bengal',
  'Sikkim',
  'Meghalaya',
  'Andaman & Nicobar',
] as const;

export const POPULAR_TAGS = [
  { id: 'all', label: 'All Destinations' },
  { id: 'hill_station', label: 'Hill Stations' },
  { id: 'snow', label: 'Snowfall & Skiing' },
  { id: 'beach', label: 'Beaches & Coastal' },
  { id: 'heritage', label: 'Heritage & Forts' },
  { id: 'lake', label: 'Lakes & Backwaters' },
  { id: 'adventure', label: 'Adventure & Trekking' },
  { id: 'spiritual', label: 'Spiritual & Ghats' },
  { id: 'wildlife', label: 'Wildlife & Safari' },
  { id: 'tea_estate', label: 'Tea & Coffee Estates' },
] as const;
