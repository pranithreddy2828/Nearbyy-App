// Nearbyy Firebase & Data Service Mock Layer
// Easily swappable with actual Firestore & Storage APIs.

export interface Review {
  id: string;
  placeId: string;
  userId: string;
  username: string;
  userAvatar?: string;
  ratings: {
    food: number;
    cleanliness: number;
    crowd: number;
    parking: number;
    value: number;
  };
  overall: number;
  text: string;
  photos: string[];
  likes: number;
  commentsCount: number;
  createdAt: string;
}

export interface Place {
  id: string;
  name: string;
  category: 'Food' | 'Cafes' | 'Parks' | 'Viewpoints' | 'Gaming' | 'Malls' | 'Theaters' | 'Shopping' | 'Street Food' | 'Photography Spots' | 'Hidden Gems';
  description: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timings: string;
  entryFee: string;
  parkingAvailable: boolean;
  contactNumber: string;
  website: string;
  coverImage: string;
  images: string[];
  submittedBy: string; // username
  status: 'Approved' | 'Pending Approval' | 'Rejected';
  overallRating: number;
  ratingsBreakdown: {
    food: number;
    cleanliness: number;
    crowd: number;
    parking: number;
    value: number;
  };
  reviewsCount: number;
  familyFriendly: boolean;
  likes: number;
  saves: number;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  bio: string;
  profilePicture: string;
  city: string;
  reputationPoints: number;
  badge: 'Explorer' | 'Scout' | 'Guide' | 'Local Legend' | 'Nearbyy Star';
  savedPlaces: string[]; // placeIds
  following: string[]; // usernames
  role: 'admin' | 'user';
  coverPhoto?: string;
  socialLinks?: {
    youtube?: string;
    instagram?: string;
    facebook?: string;
    email?: string;
  };
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  coverImage: string;
  placeIds: string[];
  createdBy: string; // username
}

// Haversine Distance Helper
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return Number(d.toFixed(1));
}

// Points Table
export const GAMIFICATION_RULES = {
  ADD_PLACE: 25,
  APPROVED_PLACE: 50,
  REVIEW: 10,
  PHOTO_UPLOAD: 5,
  LIKE_RECEIVED: 2,
  TOP_CONTRIBUTOR: 200,
};

export function getBadgeForPoints(points: number): UserProfile['badge'] {
  if (points >= 5000) return 'Nearbyy Star';
  if (points >= 3000) return 'Local Legend';
  if (points >= 1500) return 'Guide';
  if (points >= 500) return 'Scout';
  return 'Explorer';
}

// Seeded Data
export const INITIAL_PLACES: Place[] = [
  {
    id: '1',
    name: 'Charminar Street Bites',
    category: 'Street Food',
    description: 'The iconic historical center of Hyderabad, famous for Nimrah Cafe Irani chai, Osmania biscuits, and dynamic street side kebabs.',
    address: 'Charminar Rd, Char Kaman, Ghansi Bazaar, Hyderabad, Telangana 500002',
    coordinates: { latitude: 17.3616, longitude: 78.4747 },
    timings: '04:00 AM - 11:30 PM',
    entryFee: 'Free (Food is charged)',
    parkingAvailable: false,
    contactNumber: '+91 40 2452 1234',
    website: 'https://nimrahcafe.com',
    coverImage: 'https://images.unsplash.com/photo-1627581177699-db048bd7818b?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1627581177699-db048bd7818b?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80'
    ],
    submittedBy: 'secunderabad_foodie',
    status: 'Approved',
    overallRating: 4.8,
    ratingsBreakdown: { food: 5.0, cleanliness: 3.5, crowd: 4.8, parking: 2.0, value: 5.0 },
    reviewsCount: 124,
    familyFriendly: true,
    likes: 340,
    saves: 520,
    createdAt: '2026-01-10T12:00:00Z',
  },
  {
    id: '2',
    name: 'Khajaguda Hills Viewpoint',
    category: 'Hidden Gems',
    description: 'A spectacular boulder-strewn hillock offering sweeping views of the Gachibowli IT corridor. Perfect for early morning hikes, sunsets, and climbing enthusiasts.',
    address: 'Khajaguda, Hyderabad, Telangana 500075',
    coordinates: { latitude: 17.4086, longitude: 78.3540 },
    timings: '05:00 AM - 07:00 PM',
    entryFee: 'Free',
    parkingAvailable: true,
    contactNumber: 'N/A',
    website: 'https://telanganatourism.gov.in',
    coverImage: 'https://images.unsplash.com/photo-1608958416790-2cf8f83060cb?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1608958416790-2cf8f83060cb?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80'
    ],
    submittedBy: 'nature_scout',
    status: 'Approved',
    overallRating: 4.6,
    ratingsBreakdown: { food: 1.0, cleanliness: 4.2, crowd: 3.5, parking: 4.5, value: 5.0 },
    reviewsCount: 45,
    familyFriendly: true,
    likes: 180,
    saves: 290,
    createdAt: '2026-02-15T08:00:00Z',
  },
  {
    id: '3',
    name: 'Durgam Cheruvu Cable Bridge Cafe Area',
    category: 'Cafes',
    description: 'Overlooking the stunning illuminated cable suspension bridge, this area hosts upscale rooftop cafes serving continental cuisines and signature coffees.',
    address: 'Road No 45, Jubilee Hills, Hyderabad, Telangana 500033',
    coordinates: { latitude: 17.4279, longitude: 78.3840 },
    timings: '11:00 AM - 12:30 AM',
    entryFee: 'No Entry Fee (Cafe charges apply)',
    parkingAvailable: true,
    contactNumber: '+91 9988776655',
    website: 'https://durgamcheruvucafe.in',
    coverImage: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&auto=format&fit=crop&q=80'
    ],
    submittedBy: 'coffeelover_hyd',
    status: 'Approved',
    overallRating: 4.5,
    ratingsBreakdown: { food: 4.5, cleanliness: 4.7, crowd: 4.2, parking: 3.8, value: 4.0 },
    reviewsCount: 89,
    familyFriendly: true,
    likes: 215,
    saves: 410,
    createdAt: '2026-03-01T10:00:00Z',
  },
  {
    id: '4',
    name: 'Golconda Fort Secret Tunnels',
    category: 'Hidden Gems',
    description: 'A fascinating maze of tunnels and whispering halls inside the 16th-century fortress. Incredible acoustic engineering highlights the fort entry warning systems.',
    address: 'Ibrahim Bagh, Hyderabad, Telangana 500008',
    coordinates: { latitude: 17.3833, longitude: 78.4011 },
    timings: '09:00 AM - 05:30 PM',
    entryFee: '₹40 for Indians, ₹300 for Foreigners',
    parkingAvailable: true,
    contactNumber: '+91 40 2351 2401',
    website: 'https://asi.nic.in',
    coverImage: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590050752117-238cb0612b1b?w=600&auto=format&fit=crop&q=80'
    ],
    submittedBy: 'history_buff_hyd',
    status: 'Approved',
    overallRating: 4.7,
    ratingsBreakdown: { food: 2.5, cleanliness: 4.0, crowd: 4.5, parking: 3.0, value: 4.8 },
    reviewsCount: 210,
    familyFriendly: true,
    likes: 560,
    saves: 780,
    createdAt: '2026-01-20T14:00:00Z',
  },
  {
    id: '5',
    name: 'Birla Mandir Sunset Point',
    category: 'Viewpoints',
    description: 'Built entirely with white Rajasthani marble, this temple stands high on a hilltop called Naubat Pahad, offering a panoramic sunset vista over Hussain Sagar lake.',
    address: 'Hill Fort Rd, Ambedkar Colony, Khairtabad, Hyderabad, Telangana 500004',
    coordinates: { latitude: 17.4062, longitude: 78.4690 },
    timings: '06:00 AM - 12:00 PM, 04:00 PM - 09:00 PM',
    entryFee: 'Free (No electronics allowed inside)',
    parkingAvailable: true,
    contactNumber: '+91 40 2345 0123',
    website: 'https://birlamandir.org',
    coverImage: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&auto=format&fit=crop&q=80'
    ],
    submittedBy: 'peaceful_wanderer',
    status: 'Approved',
    overallRating: 4.4,
    ratingsBreakdown: { food: 2.0, cleanliness: 4.9, crowd: 4.2, parking: 2.5, value: 5.0 },
    reviewsCount: 62,
    familyFriendly: true,
    likes: 120,
    saves: 180,
    createdAt: '2026-02-28T16:00:00Z',
  },
  {
    id: '6',
    name: 'The Roast Laboratory',
    category: 'Cafes',
    description: 'Specialty coffee roastery hidden in the quiet lanes of Film Nagar. Outstanding cold brews, sourdough toasts, and lush glassmorphic outdoor architecture.',
    address: 'Road No 3, Film Nagar, Jubilee Hills, Hyderabad, Telangana 500096',
    coordinates: { latitude: 17.4120, longitude: 78.4020 },
    timings: '08:00 AM - 11:00 PM',
    entryFee: 'Free Entry',
    parkingAvailable: true,
    contactNumber: '+91 90001 90002',
    website: 'https://roastlab.in',
    coverImage: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80'
    ],
    submittedBy: 'coffeelover_hyd',
    status: 'Approved',
    overallRating: 4.7,
    ratingsBreakdown: { food: 4.8, cleanliness: 4.8, crowd: 3.5, parking: 4.0, value: 4.2 },
    reviewsCount: 34,
    familyFriendly: true,
    likes: 85,
    saves: 195,
    createdAt: '2026-04-05T09:30:00Z',
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'r1',
    placeId: '1',
    userId: 'u2',
    username: 'coffeelover_hyd',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    ratings: { food: 5, cleanliness: 3, crowd: 5, parking: 1, value: 5 },
    overall: 3.8,
    text: 'Unmatched Irani Chai and Osmania Biscuits at Nimrah! Finding parking is a nightmare, so try to take an auto or walk. Extremely crowded but absolutely worth the vibe.',
    photos: ['https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80'],
    likes: 42,
    commentsCount: 3,
    createdAt: '2026-05-10T14:30:00Z'
  },
  {
    id: 'r2',
    placeId: '2',
    userId: 'u3',
    username: 'secunderabad_foodie',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    ratings: { food: 1, cleanliness: 4, crowd: 3, parking: 5, value: 5 },
    overall: 3.6,
    text: 'A hidden peaceful escape in the middle of Gachibowli. Climb up to the top boulder during sunset for the best view. No food stalls nearby, so carry your own water.',
    photos: [],
    likes: 18,
    commentsCount: 1,
    createdAt: '2026-05-18T18:15:00Z'
  }
];

export const INITIAL_LEADERBOARD = [
  { username: 'secunderabad_foodie', points: 2450, badge: 'Nearbyy Star', profilePicture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80' },
  { username: 'nature_scout', points: 1890, badge: 'Nearbyy Star', profilePicture: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80' },
  { username: 'history_buff_hyd', points: 1420, badge: 'Local Legend', profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
  { username: 'coffeelover_hyd', points: 950, badge: 'Local Legend', profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80' },
  { username: 'peaceful_wanderer', points: 510, badge: 'Guide', profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' }
];

export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: 'c1',
    name: 'Weekend Food Tour',
    description: 'The ultimate list of places to satisfy your Hyderabad biryani, kebab, and sweet cravings.',
    coverImage: 'https://images.unsplash.com/photo-1627581177699-db048bd7818b?w=600&auto=format&fit=crop&q=80',
    placeIds: ['1'],
    createdBy: 'secunderabad_foodie'
  },
  {
    id: 'c2',
    name: 'Date Spots & Sunsets',
    description: 'Scenic viewpoint climbs, peaceful temples, and beautiful lake lookouts.',
    coverImage: 'https://images.unsplash.com/photo-1608958416790-2cf8f83060cb?w=600&auto=format&fit=crop&q=80',
    placeIds: ['2', '3', '5'],
    createdBy: 'nature_scout'
  },
  {
    id: 'c3',
    name: 'Hyderabad Hidden Gems',
    description: 'Places that even locals might not fully know about!',
    coverImage: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=80',
    placeIds: ['2', '4', '6'],
    createdBy: 'history_buff_hyd'
  }
];
