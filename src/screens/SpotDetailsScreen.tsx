import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, TextInput, Dimensions, Image, ImageBackground, Animated, Modal, KeyboardAvoidingView, Platform, SafeAreaView, Share, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useApp } from '../context/AppContext';
import { calculateDistance } from '../services/firebase';
import GlassCard from '../components/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

const { width } = Dimensions.get('window');

interface SpotDetailsScreenProps {
  placeId: string;
  onBack: () => void;
  userCoords: { latitude: number; longitude: number };
  onSelectPlace?: (placeId: string) => void;
}

export const SpotDetailsScreen: React.FC<SpotDetailsScreenProps> = ({ placeId, onBack, userCoords, onSelectPlace }) => {
  const { places, reviews, submitReview, toggleSavePlace, user, theme, triggerHaptic, leaderboard, toggleFollowUser } = useApp();
  const isDark = theme === 'dark';

  const place = places.find(p => p.id === placeId);
  const placeReviews = reviews.filter(r => r.placeId === placeId);

  // Entry and Exit animations using premium spring physics
  const animationProgress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.spring(animationProgress, {
      toValue: 1,
      damping: 18,
      mass: 0.8,
      stiffness: 90,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleBack = () => {
    Animated.timing(animationProgress, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      onBack();
    });
  };

  // Review Input State
  const [reviewText, setReviewText] = useState('');
  const [addReviewModalVisible, setAddReviewModalVisible] = useState(false);
  const [ratings, setRatings] = useState({
    food: 5,
    cleanliness: 5,
    crowd: 5,
    parking: 5,
    value: 5
  });

  const [sortOption, setSortOption] = useState<'latest' | 'helpful' | 'highest'>('latest');

  // Curator Modal State
  const [curatorModalVisible, setCuratorModalVisible] = useState(false);

  if (!place) return null;

  const distance = calculateDistance(
    userCoords.latitude,
    userCoords.longitude,
    place.coordinates.latitude,
    place.coordinates.longitude
  );

  const isSaved = user?.savedPlaces.includes(place.id) || false;

  const uploader = React.useMemo(() => {
    const username = place.submittedBy;
    if (user && user.username === username) {
      return {
        username: user.username,
        profilePicture: user.profilePicture,
        badge: user.badge
      };
    }
    const matchedCurator = leaderboard.find(l => l.username === username);
    if (matchedCurator) {
      return {
        username: matchedCurator.username,
        profilePicture: matchedCurator.profilePicture,
        badge: matchedCurator.badge
      };
    }
    // Fallback defaults
    return {
      username,
      profilePicture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      badge: 'Explorer'
    };
  }, [place.submittedBy, user, leaderboard]);

  const isFollowing = user?.following.includes(uploader.username) || false;

  const followersCount = React.useMemo(() => {
    const baseCount = uploader.username.length * 15 + 40;
    return isFollowing ? baseCount + 1 : baseCount;
  }, [uploader.username, isFollowing]);

  const handleOpenDirections = () => {
    triggerHaptic();
    const lat = place.coordinates.latitude;
    const lng = place.coordinates.longitude;
    const label = encodeURIComponent(place.name);
    
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    });

    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          const browserUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
          Linking.openURL(browserUrl);
        }
      })
      .catch(() => {
        const browserUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
        Linking.openURL(browserUrl);
      });
  };

  const handleShare = async () => {
    try {
      triggerHaptic();
      await Share.share({
        message: `Check out this amazing spot on Nearbyy: ${place.name} located at ${place.address}!`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleReviewSubmit = () => {
    if (!reviewText) return;
    triggerHaptic();
    submitReview(place.id, reviewText, ratings, []);
    setReviewText('');
    setAddReviewModalVisible(false);
  };

  const handleRatingChange = (category: keyof typeof ratings, score: number) => {
    triggerHaptic();
    setRatings(prev => ({ ...prev, [category]: score }));
  };

  const sortedReviews = [...placeReviews].sort((a, b) => {
    if (sortOption === 'highest') return b.overall - a.overall;
    if (sortOption === 'helpful') return b.likes - a.likes;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <Animated.View style={{ 
      flex: 1, 
      opacity: animationProgress, 
      transform: [{ 
        translateY: animationProgress.interpolate({ 
          inputRange: [0, 1], 
          outputRange: [400, 0] 
        }) 
      }] 
    }}>
      <ScrollView 
        style={[styles.container, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Immersive Cover Image Header */}
        <ImageBackground source={{ uri: place.coverImage }} style={styles.immersiveCover}>
          <LinearGradient
            colors={['rgba(0,0,0,0.6)', 'transparent', 'rgba(0,0,0,0.9)']}
            style={styles.immersiveGradient}
          >
            <View style={styles.topActionsRow}>
              <TouchableOpacity onPress={handleBack} activeOpacity={0.8}>
                <BlurView tint="dark" intensity={75} style={[styles.circleBtn, { marginLeft: 0 }]}>
                  <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                </BlurView>
              </TouchableOpacity>
              <View style={styles.topRightActions}>
                <TouchableOpacity onPress={() => toggleSavePlace(place.id)} activeOpacity={0.8}>
                  <BlurView tint="dark" intensity={75} style={styles.circleBtn}>
                    <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={20} color={isSaved ? Colors.primary : "#FFFFFF"} />
                  </BlurView>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.heroDetails}>
              <View style={styles.heroBadgeRow}>
                <View style={styles.heroCategoryBadge}>
                  <Text style={styles.heroCategoryText}>{place.category}</Text>
                </View>
                <Text style={styles.heroDistanceText}>📍 {distance} km away</Text>
              </View>
              <Text style={styles.heroPlaceName}>{place.name}</Text>
              <Text style={styles.heroPlaceAddress}>{place.address}</Text>
            </View>
          </LinearGradient>
        </ImageBackground>

      {/* Main Details Panel */}
      <View style={styles.body}>

        {/* Action Button Strip */}
        <View style={styles.actionStrip}>
          <GlassCard style={{ flex: 0.31 }}>
            <TouchableOpacity style={[styles.actionBtn, { flex: 1, borderWidth: 0, backgroundColor: 'transparent', height: '100%' }]} onPress={handleOpenDirections}>
              <Ionicons name="navigate" size={18} color={Colors.primary} />
              <Text style={styles.actionBtnText}>Directions</Text>
            </TouchableOpacity>
          </GlassCard>
          <GlassCard style={{ flex: 0.31 }}>
            <TouchableOpacity style={[styles.actionBtn, { flex: 1, borderWidth: 0, backgroundColor: 'transparent', height: '100%' }]} onPress={handleShare}>
              <Ionicons name="share-social" size={18} color={Colors.primary} />
              <Text style={styles.actionBtnText}>Share</Text>
            </TouchableOpacity>
          </GlassCard>
          <GlassCard style={{ flex: 0.31 }}>
            <TouchableOpacity style={[styles.actionBtn, { flex: 1, borderWidth: 0, backgroundColor: 'transparent', height: '100%' }]} onPress={() => { triggerHaptic(); setAddReviewModalVisible(true); }}>
              <Ionicons name="create" size={18} color={Colors.primary} />
              <Text style={styles.actionBtnText}>Add Review</Text>
            </TouchableOpacity>
          </GlassCard>
        </View>

        {/* Description */}
        <View style={styles.fullWidthSection}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>About this Spot</Text>
          <Text style={[styles.descText, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>{place.description}</Text>
        </View>
        <View style={[styles.sectionDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />

        {/* Spot Curator */}
        <View style={styles.fullWidthSection}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Spot Curator</Text>
          <GlassCard style={styles.curatorCard}>
            <View style={styles.curatorRow}>
              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }} 
                activeOpacity={0.7} 
                onPress={() => { triggerHaptic(); setCuratorModalVisible(true); }}
              >
                <Image source={{ uri: uploader.profilePicture }} style={styles.curatorAvatar} />
                <View style={styles.curatorMeta}>
                  <Text style={[styles.curatorName, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Uploaded by @{uploader.username}</Text>
                  <View style={styles.curatorBadgeRow}>
                    <Ionicons name="ribbon-outline" size={12} color={Colors.primary} style={{ marginRight: 4 }} />
                    <Text style={styles.curatorBadgeText}>{uploader.badge}</Text>
                  </View>
                </View>
              </TouchableOpacity>
              {user && user.username !== uploader.username && (
                <TouchableOpacity 
                  style={[
                    styles.curatorFollowBtn, 
                    { backgroundColor: isFollowing ? 'rgba(99, 102, 241, 0.1)' : Colors.primary }
                  ]}
                  onPress={() => {
                    triggerHaptic();
                    toggleFollowUser(uploader.username);
                  }}
                >
                  <Text style={[styles.curatorFollowText, { color: isFollowing ? Colors.primary : '#FFFFFF' }]}>
                    {isFollowing ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        </View>
        <View style={[styles.sectionDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />

        {/* Quick Info Grid */}
        <View style={styles.fullWidthSection}>
          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <Ionicons name="time-outline" size={16} color="#FFB800" />
              <View style={styles.gridTextContainer}>
                <Text style={styles.gridLabel}>Timings</Text>
                <Text style={[styles.gridVal, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{place.timings}</Text>
              </View>
            </View>
            <View style={styles.gridCol}>
              <Ionicons name="card-outline" size={16} color={Colors.primary} />
              <View style={styles.gridTextContainer}>
                <Text style={styles.gridLabel}>Entry Fee</Text>
                <Text style={[styles.gridVal, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{place.entryFee}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.gridRow, { marginTop: 16 }]}>
            <View style={styles.gridCol}>
              <Ionicons name="car-outline" size={16} color={Colors.success} />
              <View style={styles.gridTextContainer}>
                <Text style={styles.gridLabel}>Parking</Text>
                <Text style={[styles.gridVal, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>
                  {place.parkingAvailable ? 'Available' : 'No Parking'}
                </Text>
              </View>
            </View>
            <View style={styles.gridCol}>
              <Ionicons name="call-outline" size={16} color={Colors.primary} />
              <View style={styles.gridTextContainer}>
                <Text style={styles.gridLabel}>Contact</Text>
                <Text style={[styles.gridVal, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{place.contactNumber}</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={[styles.sectionDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />

        {/* Multidimensional Ratings System */}
        <View style={styles.fullWidthSection}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Rating Metrics</Text>
          <View style={styles.ratingSummaryRow}>
            <Text style={[styles.ratingBigVal, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{place.overallRating || 'N/A'}</Text>
            <View style={styles.ratingStars}>
              <Ionicons name="star" size={18} color="#FFB800" />
              <Text style={styles.ratingStarsSub}>based on {place.reviewsCount} reviews</Text>
            </View>
          </View>

          {/* Breakdown bars */}
          {Object.entries(place.ratingsBreakdown).map(([key, val]) => (
            <View key={key} style={styles.metricRow}>
              <Text style={styles.metricLabel}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
              <View style={[styles.metricBarBg, { backgroundColor: isDark ? '#232732' : '#EAECEF' }]}>
                <View style={[styles.metricBarFill, { width: `${(val / 5) * 100}%` }]} />
              </View>
              <Text style={[styles.metricValText, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{val} / 5</Text>
            </View>
          ))}
        </View>
        <View style={[styles.sectionDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />



        {/* Reviews Section */}
        <View style={styles.reviewsHeaderRow}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 0 }]}>
            Reviews ({sortedReviews.length})
          </Text>

          {/* Sort Menu */}
          <View style={styles.sortContainer}>
            {(['latest', 'helpful', 'highest'] as const).map((opt) => (
              <TouchableOpacity 
                key={opt}
                style={[styles.sortChip, sortOption === opt && styles.sortChipActive]}
                onPress={() => { triggerHaptic(); setSortOption(opt); }}
              >
                <Text style={[styles.sortChipText, sortOption === opt && styles.sortChipTextActive]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {sortedReviews.map((rev) => (
          <GlassCard key={rev.id} style={styles.reviewCard}>
            <View style={styles.revUserHeader}>
              <Image source={{ uri: rev.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }} style={styles.revAvatar} />
              <View style={styles.revMeta}>
                <Text style={[styles.revUsername, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>@{rev.username}</Text>
                <Text style={styles.revDate}>{new Date(rev.createdAt).toLocaleDateString()}</Text>
              </View>
              <View style={styles.revOverall}>
                <Text style={styles.revOverallText}>⭐ {rev.overall}</Text>
              </View>
            </View>
            <Text style={[styles.revText, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>{rev.text}</Text>
            <View style={styles.revFooter}>
              <TouchableOpacity style={styles.revActionBtn}>
                <Ionicons name="thumbs-up-outline" size={14} color="#00C896" />
                <Text style={styles.revActionText}>{rev.likes} helpful</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.revActionBtn}>
                <Ionicons name="chatbox-outline" size={14} color="#A0A5B5" />
                <Text style={styles.revActionText}>{rev.commentsCount} comments</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        ))}

        {sortedReviews.length === 0 && (
          <Text style={styles.noReviewsText}>Be the first to review this spot and earn reputation points!</Text>
        )}
      </View>
    </ScrollView>

    {/* Add Review Full Screen Modal */}
    <Modal visible={addReviewModalVisible} animationType="slide" transparent={false}>
      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40, paddingBottom: 40 }}>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 28, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', letterSpacing: -0.5 }}>Write a Review</Text>
            <TouchableOpacity onPress={() => setAddReviewModalVisible(false)} style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', padding: 8, borderRadius: 20 }}>
              <Ionicons name="close" size={24} color={isDark ? '#A0A5B5' : '#5B6275'} />
            </TouchableOpacity>
          </View>

              {Object.keys(ratings).map((cat) => (
                <View key={cat} style={styles.reviewStarSelector}>
                  <Text style={[styles.reviewStarSelectorLabel, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{cat.toUpperCase()}</Text>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((score) => (
                      <TouchableOpacity key={score} onPress={() => handleRatingChange(cat as any, score)}>
                        <Ionicons 
                          name={score <= (ratings as any)[cat] ? "star" : "star-outline"} 
                          size={26} 
                          color="#FFB800" 
                          style={{ marginRight: 8 }}
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))}

              <TextInput
                placeholder="Share details about parking, crowd, and your overall experience..."
                placeholderTextColor="#5B6275"
                value={reviewText}
                onChangeText={setReviewText}
                multiline
                numberOfLines={4}
                style={[styles.reviewFormInput, { backgroundColor: isDark ? '#1E2229' : '#F8FAFC', color: isDark ? '#FFFFFF' : '#1A1D24', height: 100 }]}
              />

              <TouchableOpacity onPress={handleReviewSubmit}>
                <LinearGradient
                  colors={Colors.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 10 }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 }}>Submit & Earn +10 XP</Text>
                </LinearGradient>
              </TouchableOpacity>

            </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>

    {/* Curator Profile Full Screen Modal */}
    <Modal visible={curatorModalVisible} animationType="slide" transparent={false}>
      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
        <ScrollView style={{ flex: 1 }}>
          {/* Header Banner */}
          <ImageBackground 
            source={{ uri: 'https://images.unsplash.com/photo-1608958416790-2cf8f83060cb?w=600&auto=format&fit=crop&q=80' }} 
            style={{ height: 180, width: '100%', justifyContent: 'flex-start' }}
          >
            <LinearGradient
              colors={['rgba(0,0,0,0.6)', 'transparent']}
              style={{ flex: 1, padding: 16 }}
            >
              <TouchableOpacity 
                onPress={() => setCuratorModalVisible(false)} 
                style={{ backgroundColor: 'rgba(0,0,0,0.5)', padding: 8, borderRadius: 20, alignSelf: 'flex-start' }}
              >
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>
          </ImageBackground>

          {/* Profile Details Container */}
          <View style={{ paddingHorizontal: 20, marginTop: -50, alignItems: 'center' }}>
            <Image 
              source={{ uri: uploader.profilePicture }} 
              style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: isDark ? Colors.dark.background : Colors.light.background, backgroundColor: '#1E2229' }} 
            />
            
            <Text style={{ fontSize: 24, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', marginTop: 12 }}>
              @{uploader.username}
            </Text>
            
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, backgroundColor: 'rgba(99,102,241,0.1)', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 12 }}>
              <Ionicons name="ribbon" size={14} color={Colors.primary} style={{ marginRight: 4 }} />
              <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 13 }}>{uploader.badge}</Text>
            </View>

            <Text style={{ color: isDark ? '#A0A5B5' : '#4E5464', fontSize: 14, textAlign: 'center', marginVertical: 16, paddingHorizontal: 10 }}>
              Discovering local favorites and hidden gems around Hyderabad 📍
            </Text>

            {/* Follow/Unfollow Button */}
            {user && user.username !== uploader.username && (
              <TouchableOpacity 
                style={{
                  width: '100%',
                  paddingVertical: 12,
                  borderRadius: 12,
                  backgroundColor: isFollowing ? 'rgba(99, 102, 241, 0.1)' : Colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 20,
                  borderWidth: isFollowing ? 1 : 0,
                  borderColor: Colors.primary,
                }}
                onPress={() => {
                  triggerHaptic();
                  toggleFollowUser(uploader.username);
                }}
              >
                <Text style={{ color: isFollowing ? Colors.primary : '#FFFFFF', fontWeight: 'bold', fontSize: 15 }}>
                  {isFollowing ? 'Following Curator' : 'Follow Curator'}
                </Text>
              </TouchableOpacity>
            )}

            {/* Stats Row */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 24 }}>
              <GlassCard style={{ flex: 1, marginRight: 6, padding: 12, alignItems: 'center' }}>
                <Text style={{ color: '#5B6275', fontSize: 10, fontWeight: 'bold' }}>POINTS</Text>
                <Text style={{ color: '#FFB800', fontSize: 15, fontWeight: 'bold', marginTop: 4 }}>
                  {leaderboard.find(l => l.username === uploader.username)?.points || 150} XP
                </Text>
              </GlassCard>

              <GlassCard style={{ flex: 1, marginRight: 6, padding: 12, alignItems: 'center' }}>
                <Text style={{ color: '#5B6275', fontSize: 10, fontWeight: 'bold' }}>FOLLOWERS</Text>
                <Text style={{ color: Colors.primary, fontSize: 15, fontWeight: 'bold', marginTop: 4 }}>
                  {followersCount}
                </Text>
              </GlassCard>

              <GlassCard style={{ flex: 1, padding: 12, alignItems: 'center' }}>
                <Text style={{ color: '#5B6275', fontSize: 10, fontWeight: 'bold' }}>CURATIONS</Text>
                <Text style={{ color: Colors.success, fontSize: 15, fontWeight: 'bold', marginTop: 4 }}>
                  {places.filter(p => p.submittedBy === uploader.username && p.status === 'Approved').length} Spots
                </Text>
              </GlassCard>
            </View>

            {/* Curator's Spots Section */}
            <View style={{ width: '100%', alignItems: 'flex-start', paddingBottom: 40 }}>
              <Text style={{ fontSize: 18, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 16 }}>
                Curated Spots
              </Text>
              
              {places.filter(p => p.submittedBy === uploader.username && p.status === 'Approved').map((curatedPlace) => {
                return (
                  <TouchableOpacity 
                    key={curatedPlace.id} 
                    style={{ width: '100%', marginBottom: 12 }}
                    onPress={() => {
                      triggerHaptic();
                      if (onSelectPlace) {
                        setCuratorModalVisible(false);
                        onSelectPlace(curatedPlace.id);
                      }
                    }}
                  >
                    <GlassCard>
                      <View style={{ flexDirection: 'row', padding: 10, alignItems: 'center' }}>
                        <Image source={{ uri: curatedPlace.coverImage }} style={{ width: 60, height: 60, borderRadius: 12, marginRight: 12 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 14, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24' }} numberOfLines={1}>
                            {curatedPlace.name}
                          </Text>
                          <Text style={{ fontSize: 11, color: '#8A92A6', marginTop: 2 }} numberOfLines={1}>
                            {curatedPlace.category} • ⭐ {curatedPlace.overallRating}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#8A92A6" />
                      </View>
                    </GlassCard>
                  </TouchableOpacity>
                );
              })}

              {places.filter(p => p.submittedBy === uploader.username && p.status === 'Approved').length === 0 && (
                <Text style={{ color: '#8A92A6', fontSize: 13, fontStyle: 'italic' }}>
                  No approved curations yet.
                </Text>
              )}
            </View>

          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  </Animated.View>
);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  immersiveCover: {
    height: 350,
    width: '100%',
  },
  immersiveGradient: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  topActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  topRightActions: {
    flexDirection: 'row',
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 17, 21, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    overflow: 'hidden',
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1.2,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  heroDetails: {
    paddingHorizontal: 20,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroCategoryBadge: {
    backgroundColor: Colors.primary,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 10,
  },
  heroCategoryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 11,
  },
  heroDistanceText: {
    color: '#EAECEF',
    fontSize: 12,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroPlaceName: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroPlaceAddress: {
    fontSize: 14,
    color: '#EAECEF',
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  actionStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionBtn: {
    flex: 0.31,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    backgroundColor: 'rgba(99, 102, 241, 0.03)',
  },
  actionBtnText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 11,
    marginLeft: 6,
  },
  fullWidthSection: {
    paddingVertical: 12,
  },
  curatorCard: {
    padding: 14,
    borderRadius: 16,
  },
  curatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  curatorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  curatorMeta: {
    flex: 1,
  },
  curatorName: {
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: -0.3,
  },
  curatorBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  curatorBadgeText: {
    fontSize: 11,
    color: '#8A92A6',
    fontWeight: '600',
  },
  curatorFollowBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  curatorFollowText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  sectionDivider: {
    height: 1,
    width: '100%',
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  descText: {
    fontSize: 14,
    lineHeight: 22,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridCol: {
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridTextContainer: {
    marginLeft: 10,
    flex: 1,
  },
  gridLabel: {
    color: '#5B6275',
    fontSize: 11,
    fontWeight: 'bold',
  },
  gridVal: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 2,
  },
  ratingSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  ratingBigVal: {
    fontSize: 32,
    fontWeight: '900',
    marginRight: 12,
  },
  ratingStars: {
    flex: 1,
  },
  ratingStarsSub: {
    color: '#5B6275',
    fontSize: 10,
    marginTop: 2,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricLabel: {
    color: '#A0A5B5',
    fontSize: 11,
    width: 80,
  },
  metricBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 10,
  },
  metricBarFill: {
    height: '100%',
    backgroundColor: '#FFB800',
    borderRadius: 3,
  },
  metricValText: {
    fontSize: 11,
    fontWeight: 'bold',
    width: 35,
    textAlign: 'right',
  },
  reviewsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  sortContainer: {
    flexDirection: 'row',
  },
  sortChip: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginLeft: 6,
  },
  sortChipActive: {
    backgroundColor: Colors.primary,
  },
  sortChipText: {
    color: '#5B6275',
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  sortChipTextActive: {
    color: '#FFFFFF',
  },
  reviewCard: {
    padding: 18,
    marginBottom: 14,
  },
  revUserHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  revAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1E2229',
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  revMeta: {
    flex: 1,
  },
  revUsername: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  revDate: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 1,
  },
  revOverall: {
    backgroundColor: 'rgba(255, 184, 0, 0.12)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 184, 0, 0.25)',
  },
  revOverallText: {
    color: '#FFB800',
    fontWeight: 'bold',
    fontSize: 12,
  },
  revText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },
  revFooter: {
    flexDirection: 'row',
  },
  revActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  revActionText: {
    color: '#5B6275',
    fontSize: 10,
    marginLeft: 4,
  },
  noReviewsText: {
    color: '#5B6275',
    fontSize: 12,
    textAlign: 'center',
    marginVertical: 20,
    fontStyle: 'italic',
  },
  reviewFormCard: {
    padding: 16,
    marginBottom: 16,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  reviewStarSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  reviewStarSelectorLabel: {
    color: '#A0A5B5',
    fontSize: 10,
    fontWeight: 'bold',
    width: 100,
  },
  starsRow: {
    flexDirection: 'row',
  },
  reviewFormInput: {
    backgroundColor: '#08090C',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    height: 70,
    textAlignVertical: 'top',
    fontSize: 13,
    marginTop: 12,
    marginBottom: 12,
  },
  submitReviewBtn: {
    height: 44,
    borderRadius: 10,
    overflow: 'hidden',
  },
  submitReviewBtnGradient: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    borderRadius: 10,
  },
  submitReviewBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
export default SpotDetailsScreen;
