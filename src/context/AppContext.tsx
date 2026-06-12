import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Place, 
  Review, 
  UserProfile, 
  Collection, 
  INITIAL_PLACES, 
  INITIAL_REVIEWS, 
  INITIAL_COLLECTIONS, 
  INITIAL_LEADERBOARD,
  GAMIFICATION_RULES,
  getBadgeForPoints
} from '../services/firebase';
import * as Haptics from 'expo-haptics';

interface AppContextType {
  user: UserProfile | null;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  places: Place[];
  reviews: Review[];
  collections: Collection[];
  leaderboard: typeof INITIAL_LEADERBOARD;
  notifications: Array<{ id: string; title: string; message: string; date: string; read: boolean }>;
  login: (email: string, provider?: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  submitPlace: (placeData: Omit<Place, 'id' | 'status' | 'overallRating' | 'ratingsBreakdown' | 'reviewsCount' | 'likes' | 'saves' | 'createdAt'>) => void;
  approvePlace: (placeId: string) => void;
  rejectPlace: (placeId: string) => void;
  submitReview: (placeId: string, text: string, ratings: Review['ratings'], photos: string[]) => void;
  toggleSavePlace: (placeId: string) => void;
  toggleFollowUser: (username: string) => void;
  createCollection: (name: string, description: string, placeIds: string[]) => void;
  triggerHaptic: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [places, setPlaces] = useState<Place[]>(INITIAL_PLACES);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [collections, setCollections] = useState<Collection[]>(INITIAL_COLLECTIONS);
  const [leaderboard, setLeaderboard] = useState(INITIAL_LEADERBOARD);
  const [notifications, setNotifications] = useState<AppContextType['notifications']>([
    {
      id: 'n1',
      title: 'Welcome to Nearbyy!',
      message: 'Discover the best hidden gems in Hyderabad. Earn points by uploading new places and writing reviews.',
      date: new Date().toLocaleDateString(),
      read: false
    }
  ]);

  // Haptic feedback helper
  const triggerHaptic = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      // Ignore haptic errors on web/simulators
    }
  };

  const toggleTheme = () => {
    triggerHaptic();
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const login = async (email: string, provider = 'Email') => {
    triggerHaptic();
    // Simulate user creation or retrieval
    const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '_');
    const mockUser: UserProfile = {
      id: 'u_curr',
      name: username.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      username,
      bio: 'Discovering hidden spots around Hyderabad 📍',
      profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      city: 'Hyderabad',
      reputationPoints: 120, // Start with some initial points
      badge: 'Explorer',
      savedPlaces: ['1', '3'],
      following: ['secunderabad_foodie'],
      followersCount: 5,
      role: email.toLowerCase().includes('admin') ? 'admin' : 'user',
    };
    mockUser.badge = getBadgeForPoints(mockUser.reputationPoints);
    setUser(mockUser);
  };

  const logout = () => {
    triggerHaptic();
    setUser(null);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  const addXP = (amount: number, reason: string) => {
    if (!user) return;
    setUser(prev => {
      if (!prev) return null;
      const newPoints = prev.reputationPoints + amount;
      const newBadge = getBadgeForPoints(newPoints);
      
      // Add a notification for earning XP
      setNotifications(old => [
        {
          id: `xp_${Date.now()}`,
          title: `+${amount} XP Earned!`,
          message: `${reason}. You are now at ${newPoints} points.`,
          date: new Date().toLocaleDateString(),
          read: false
        },
        ...old
      ]);

      return {
        ...prev,
        reputationPoints: newPoints,
        badge: newBadge
      };
    });
  };

  const submitPlace = (placeData: Omit<Place, 'id' | 'status' | 'overallRating' | 'ratingsBreakdown' | 'reviewsCount' | 'likes' | 'saves' | 'createdAt'>) => {
    triggerHaptic();
    const newPlace: Place = {
      ...placeData,
      id: `p_${Date.now()}`,
      status: 'Pending Approval', // Requires admin approval
      overallRating: 0,
      ratingsBreakdown: { food: 0, cleanliness: 0, crowd: 0, parking: 0, value: 0 },
      reviewsCount: 0,
      likes: 0,
      saves: 0,
      createdAt: new Date().toISOString()
    };

    setPlaces(prev => [newPlace, ...prev]);
    addXP(GAMIFICATION_RULES.ADD_PLACE, 'Submitted a new place');

    // Notify user of pending validation
    setNotifications(old => [
      {
        id: `sub_${Date.now()}`,
        title: 'Submission Received 🔍',
        message: `"${newPlace.name}" is pending admin review and AI anti-spam validation.`,
        date: new Date().toLocaleDateString(),
        read: false
      },
      ...old
    ]);
  };

  const approvePlace = (placeId: string) => {
    triggerHaptic();
    setPlaces(prev => prev.map(p => {
      if (p.id === placeId) {
        // Find submitter to award XP
        if (p.submittedBy === user?.username) {
          addXP(GAMIFICATION_RULES.APPROVED_PLACE, 'Your submitted place was approved!');
        } else {
          // If approved by admin, trigger notifications
          setNotifications(old => [
            {
              id: `app_${Date.now()}`,
              title: 'New Place Approved! 🎉',
              message: `"${p.name}" has been approved and is now live on the Hyderabad map.`,
              date: new Date().toLocaleDateString(),
              read: false
            },
            ...old
          ]);
        }
        return { ...p, status: 'Approved' };
      }
      return p;
    }));
  };

  const rejectPlace = (placeId: string) => {
    triggerHaptic();
    setPlaces(prev => prev.map(p => p.id === placeId ? { ...p, status: 'Rejected' } : p));
  };

  const submitReview = (placeId: string, text: string, ratings: Review['ratings'], photos: string[]) => {
    if (!user) return;
    triggerHaptic();

    const reviewId = `r_${Date.now()}`;
    const overall = Number(((ratings.food + ratings.cleanliness + ratings.crowd + ratings.parking + ratings.value) / 5).toFixed(1));

    const newReview: Review = {
      id: reviewId,
      placeId,
      userId: user.id,
      username: user.username,
      userAvatar: user.profilePicture,
      ratings,
      overall,
      text,
      photos,
      likes: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString()
    };

    setReviews(prev => [newReview, ...prev]);

    // Recalculate place rating
    setPlaces(prevPlaces => prevPlaces.map(p => {
      if (p.id === placeId) {
        const newReviewsCount = p.reviewsCount + 1;
        const newBreakdown = {
          food: Number(((p.ratingsBreakdown.food * p.reviewsCount + ratings.food) / newReviewsCount).toFixed(1)),
          cleanliness: Number(((p.ratingsBreakdown.cleanliness * p.reviewsCount + ratings.cleanliness) / newReviewsCount).toFixed(1)),
          crowd: Number(((p.ratingsBreakdown.crowd * p.reviewsCount + ratings.crowd) / newReviewsCount).toFixed(1)),
          parking: Number(((p.ratingsBreakdown.parking * p.reviewsCount + ratings.parking) / newReviewsCount).toFixed(1)),
          value: Number(((p.ratingsBreakdown.value * p.reviewsCount + ratings.value) / newReviewsCount).toFixed(1))
        };
        const newOverall = Number(((newBreakdown.food + newBreakdown.cleanliness + newBreakdown.crowd + newBreakdown.parking + newBreakdown.value) / 5).toFixed(1));

        return {
          ...p,
          reviewsCount: newReviewsCount,
          ratingsBreakdown: newBreakdown,
          overallRating: newOverall
        };
      }
      return p;
    }));

    // Reward XP
    let xpAwarded = GAMIFICATION_RULES.REVIEW;
    let xpReason = 'Wrote a review';
    if (photos.length > 0) {
      xpAwarded += GAMIFICATION_RULES.PHOTO_UPLOAD * photos.length;
      xpReason = `Wrote a review and uploaded ${photos.length} photos`;
    }
    addXP(xpAwarded, xpReason);
  };

  const toggleSavePlace = (placeId: string) => {
    if (!user) return;
    triggerHaptic();
    setUser(prev => {
      if (!prev) return null;
      const alreadySaved = prev.savedPlaces.includes(placeId);
      const savedPlaces = alreadySaved 
        ? prev.savedPlaces.filter(id => id !== placeId)
        : [...prev.savedPlaces, placeId];
      
      // Update place saves count
      setPlaces(oldPlaces => oldPlaces.map(p => {
        if (p.id === placeId) {
          return { ...p, saves: p.saves + (alreadySaved ? -1 : 1) };
        }
        return p;
      }));

      return { ...prev, savedPlaces };
    });
  };

  const toggleFollowUser = (username: string) => {
    if (!user) return;
    triggerHaptic();
    setUser(prev => {
      if (!prev) return null;
      const alreadyFollowing = prev.following.includes(username);
      const following = alreadyFollowing
        ? prev.following.filter(name => name !== username)
        : [...prev.following, username];
      
      // Update leaderboard list simulated follower counts
      setLeaderboard(old => old.map(item => {
        if (item.username === username) {
          // If we follow, they get points/XP simulated or just follower count
          return { ...item };
        }
        return item;
      }));

      return { ...prev, following };
    });
  };

  const createCollection = (name: string, description: string, placeIds: string[]) => {
    if (!user) return;
    triggerHaptic();
    const newCol: Collection = {
      id: `c_${Date.now()}`,
      name,
      description,
      coverImage: places.find(p => placeIds.includes(p.id))?.coverImage || 'https://images.unsplash.com/photo-1608958416790-2cf8f83060cb?w=600&auto=format&fit=crop&q=80',
      placeIds,
      createdBy: user.username
    };
    setCollections(prev => [...prev, newCol]);
  };

  return (
    <AppContext.Provider value={{
      user,
      theme,
      toggleTheme,
      places,
      reviews,
      collections,
      leaderboard,
      notifications,
      login,
      logout,
      updateProfile,
      submitPlace,
      approvePlace,
      rejectPlace,
      submitReview,
      toggleSavePlace,
      toggleFollowUser,
      createCollection,
      triggerHaptic
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
