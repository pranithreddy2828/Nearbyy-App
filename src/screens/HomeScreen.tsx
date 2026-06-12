import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, ScrollView, TouchableOpacity, Dimensions, Image, Animated, ImageBackground, Modal, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import { useApp } from '../context/AppContext';
import { calculateDistance, Place } from '../services/firebase';
import GlassCard from '../components/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

interface HomeScreenProps {
  onSelectPlace: (placeId: string) => void;
  userCoords: { latitude: number; longitude: number };
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectPlace, userCoords }) => {
  const { places, theme, toggleTheme, triggerHaptic } = useApp();
  const isDark = theme === 'dark';

  // Animated value for hiding/showing "What's Near Me?" button
  const buttonVisibility = React.useRef(new Animated.Value(1)).current;
  const lastScrollY = React.useRef(0);

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
    // Hide when scrolling down past a small threshold, show when scrolling up
    const isScrollingDown = currentOffset > lastScrollY.current && currentOffset > 30;
    
    Animated.timing(buttonVisibility, {
      toValue: isScrollingDown ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    lastScrollY.current = currentOffset;
  };

  const [mapStyle, setMapStyle] = useState<'dark' | 'light' | 'satellite'>('dark');
  const [zoomLevel, setZoomLevel] = useState(13);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // USP "What's Near Me?" Widget States
  const [nearMeActive, setNearMeActive] = useState(false);
  const [radius, setRadius] = useState<number>(5); // default 5km
  const [uspViewMode, setUspViewMode] = useState<'map' | 'list' | 'card'>('card');
  const [uspCategory, setUspCategory] = useState<string | null>(null);

  // Map pin selection mock
  const [selectedMapPlace, setSelectedMapPlace] = useState<Place | null>(null);

  const categories = [
    { name: 'Food', icon: 'pizza' },
    { name: 'Cafes', icon: 'cafe' },
    { name: 'Parks', icon: 'leaf' },
    { name: 'Viewpoints', icon: 'image' },
    { name: 'Gaming', icon: 'game-controller' },
    { name: 'Malls', icon: 'business' },
    { name: 'Theaters', icon: 'film' },
    { name: 'Shopping', icon: 'shirt' },
    { name: 'Street Food', icon: 'fast-food' },
    { name: 'Photography Spots', icon: 'camera' },
    { name: 'Hidden Gems', icon: 'sparkles' }
  ];

  const approvedPlaces = places.filter(p => p.status === 'Approved');

  // Filter places for USP "What's Near Me"
  const nearbyPlaces = approvedPlaces.filter(place => {
    const dist = calculateDistance(
      userCoords.latitude,
      userCoords.longitude,
      place.coordinates.latitude,
      place.coordinates.longitude
    );
    if (dist > radius) return false;
    if (uspCategory && place.category !== uspCategory) return false;
    return true;
  });

  const handleZoom = (direction: 'in' | 'out') => {
    triggerHaptic();
    setZoomLevel(prev => direction === 'in' ? Math.min(18, prev + 1) : Math.max(10, prev - 1));
  };

  const mapRef = useRef<MapView>(null);

  const handleLocateMe = () => {
    triggerHaptic();
    mapRef.current?.animateToRegion({
      latitude: userCoords.latitude,
      longitude: userCoords.longitude,
      latitudeDelta: 0.05 * (radius / 5),
      longitudeDelta: 0.05 * (radius / 5),
    }, 1000);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#08090C' : '#F4F7FB' }]}>
      
      {/* Top Banner & Categories Bar */}
      <View style={styles.topHeader}>
        {/* Categories Bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories.map((cat) => (
            <TouchableOpacity 
              key={cat.name} 
              style={[
                styles.catBtn, 
                activeCategory === cat.name && styles.catBtnActive,
                { backgroundColor: isDark ? '#1A1D24' : '#EAECEF' }
              ]}
              onPress={() => { triggerHaptic(); setActiveCategory(activeCategory === cat.name ? null : cat.name); }}
            >
              <Ionicons 
                name={cat.icon as any} 
                size={14} 
                color={activeCategory === cat.name ? '#FFFFFF' : Colors.primary} 
                style={{ marginRight: 6 }} 
              />
              <Text style={[
                styles.catText, 
                activeCategory === cat.name && styles.catTextActive,
                { color: isDark ? '#A0A5B5' : '#4E5464' }
              ]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Discovery Feed replacing the Map */}
      <ScrollView 
        style={styles.feedScroll} 
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
      >
        {/* Recommendation: Trending Nearby */}
        <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Trending Nearby</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
          {approvedPlaces.map((place) => {
            const dist = calculateDistance(
              userCoords.latitude,
              userCoords.longitude,
              place.coordinates.latitude,
              place.coordinates.longitude
            );
            return (
              <TouchableOpacity key={place.id} onPress={() => onSelectPlace(place.id)} activeOpacity={0.8}>
                <View style={[
                  styles.trendingCard, 
                  { 
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                    borderWidth: 1,
                  }
                ]}>
                  <ImageBackground source={{ uri: place.coverImage }} style={styles.trendingCardImg}>
                    <LinearGradient
                      colors={['transparent', 'rgba(9, 13, 22, 0.4)', 'rgba(9, 13, 22, 0.95)']}
                      style={styles.trendingCardOverlay}
                    >
                      <View style={styles.trendingCardBadge}>
                        <Text style={styles.trendingBadgeText}>{place.category}</Text>
                      </View>
                      <Text style={styles.trendingCardName} numberOfLines={1}>{place.name}</Text>
                      <Text style={styles.trendingCardMeta}>⭐ {place.overallRating} • {dist}km</Text>
                    </LinearGradient>
                  </ImageBackground>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Section: Handpicked Hidden Gems */}
        <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24', marginTop: 24 }]}>
          Hyderabad Hidden Gems 💎
        </Text>
        {approvedPlaces.filter(p => p.category === 'Hidden Gems' || p.overallRating >= 4.6).map((place) => {
          const dist = calculateDistance(userCoords.latitude, userCoords.longitude, place.coordinates.latitude, place.coordinates.longitude);
          return (
            <TouchableOpacity key={place.id} onPress={() => onSelectPlace(place.id)} activeOpacity={0.8}>
              <View style={[
                styles.gemRowCard,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                }
              ]}>
                <View style={styles.gemImgWrapper}>
                  <Image source={{ uri: place.coverImage }} style={styles.gemRowImg} />
                  <View style={styles.gemRatingPill}>
                    <Ionicons name="star" size={10} color="#FFB800" />
                    <Text style={styles.gemRatingText}>{place.overallRating}</Text>
                  </View>
                </View>
                <View style={styles.gemRowBody}>
                  <View style={styles.gemCategoryRow}>
                    <Text style={styles.gemCategoryText}>{place.category}</Text>
                    <Text style={styles.gemDistText}>📍 {dist}km</Text>
                  </View>
                  <Text style={[styles.gemRowName, { color: isDark ? '#FFFFFF' : '#1A1D24' }]} numberOfLines={1}>{place.name}</Text>
                  <Text style={styles.gemRowAddress} numberOfLines={1}>{place.address}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Flagship USP "What's Near Me?" Floating trigger button wrapper with scale/opacity animations */}
      <Animated.View style={[
        styles.uspFloatBtnContainer,
        {
          opacity: buttonVisibility,
          transform: [
            { scale: buttonVisibility.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
            { translateY: buttonVisibility.interpolate({ inputRange: [0, 1], outputRange: [25, 0] }) }
          ]
        }
      ]}>
        <TouchableOpacity 
          style={styles.uspFloatBtn}
          activeOpacity={0.8}
          onPress={() => { triggerHaptic(); setNearMeActive(!nearMeActive); }}
        >
          <LinearGradient
            colors={nearMeActive ? [Colors.success, '#059669'] : Colors.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.uspGradientBtn}
          >
            <Ionicons name="compass" size={26} color="#FFFFFF" />
            <Text style={styles.uspBtnText}>What's Near Me?</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Full-Screen What's Near Me Map */}
      <Modal visible={nearMeActive} animationType="slide" transparent={false}>
        <View style={styles.fullScreenMapContainer}>
          <MapView 
            ref={mapRef}
            style={StyleSheet.absoluteFillObject}
            initialRegion={{
              latitude: userCoords.latitude,
              longitude: userCoords.longitude,
              latitudeDelta: 0.05 * (radius / 5),
              longitudeDelta: 0.05 * (radius / 5),
            }}
          >
            <Marker
              coordinate={{ latitude: userCoords.latitude, longitude: userCoords.longitude }}
              title="You are here"
              pinColor={Colors.primary}
            />
            {nearbyPlaces.map(place => (
              <Marker
                key={place.id}
                coordinate={{ latitude: place.coordinates.latitude, longitude: place.coordinates.longitude }}
                title={place.name}
                description={place.category}
                onPress={() => { setNearMeActive(false); onSelectPlace(place.id); }}
              />
            ))}
          </MapView>
          
          {/* Overlays */}
          <SafeAreaView style={styles.mapOverlayHeaderSafeArea} pointerEvents="box-none">
            <View style={styles.mapOverlayTopRow} pointerEvents="box-none">
              <TouchableOpacity 
                style={[styles.mapCloseBtn, { backgroundColor: isDark ? 'rgba(26,29,36,0.85)' : 'rgba(255,255,255,0.85)' }]}
                onPress={() => { triggerHaptic(); setNearMeActive(false); }}
              >
                <Ionicons name="chevron-down" size={28} color={isDark ? '#FFFFFF' : '#1A1D24'} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          {/* Right Side Vertical Radius Selector */}
          <View style={styles.mapOverlayRightPanel} pointerEvents="box-none">
            <View style={[styles.verticalRadiusPill, { backgroundColor: isDark ? 'rgba(26,29,36,0.85)' : 'rgba(255,255,255,0.85)' }]}>
              <Ionicons name="swap-vertical" size={16} color={isDark ? '#A0A5B5' : '#4E5464'} style={{ marginBottom: 12 }} />
              {[1, 3, 5, 10, 25].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.verticalRadiusChip, 
                    radius === r && styles.radiusChipMapActive,
                    radius !== r && { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }
                  ]}
                  onPress={() => { triggerHaptic(); setRadius(r); }}
                >
                  <Text style={[
                    styles.verticalRadiusText, 
                    radius === r ? styles.radiusTextMapActive : { color: isDark ? '#A0A5B5' : '#4E5464' }
                  ]}>{r}km</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.locateMeBtn, { backgroundColor: isDark ? 'rgba(26,29,36,0.85)' : 'rgba(255,255,255,0.85)' }]}
              onPress={handleLocateMe}
            >
              <Ionicons name="locate" size={24} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Bottom Places Scroll */}
          <View style={styles.mapOverlayBottom} pointerEvents="box-none">
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              style={styles.uspCardsScroll}
              contentContainerStyle={{ paddingRight: 32 }}
              snapToInterval={width * 0.75 + 16}
              decelerationRate="fast"
            >
              {nearbyPlaces.map((place) => {
                const dist = calculateDistance(userCoords.latitude, userCoords.longitude, place.coordinates.latitude, place.coordinates.longitude);
                return (
                  <TouchableOpacity 
                    key={place.id} 
                    onPress={() => { setNearMeActive(false); onSelectPlace(place.id); }}
                    activeOpacity={0.9}
                    style={styles.uspPlaceCardWrapper}
                  >
                    <View style={[styles.uspPlaceCard, { backgroundColor: isDark ? 'rgba(26,29,36,0.95)' : 'rgba(255,255,255,0.95)' }]}>
                      <Image source={{ uri: place.coverImage }} style={styles.uspCardImg} />
                      <View style={styles.uspCardBody}>
                        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                          <Text style={[styles.uspPlaceName, { color: isDark ? '#FFFFFF' : '#1A1D24', flex: 1 }]} numberOfLines={1}>{place.name}</Text>
                          <View style={styles.uspCardRating}>
                            <Ionicons name="star" size={12} color="#FFB800" />
                            <Text style={styles.uspCardRatingText}>{place.overallRating}</Text>
                          </View>
                        </View>
                        <Text style={styles.uspPlaceMeta}>{place.category} • {dist}km away</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
              {nearbyPlaces.length === 0 && (
                <View style={[styles.uspPlaceCardEmpty, { backgroundColor: isDark ? 'rgba(26,29,36,0.95)' : 'rgba(255,255,255,0.95)' }]}>
                  <Ionicons name="sad-outline" size={32} color="#A0A5B5" style={{marginBottom: 8}} />
                  <Text style={styles.uspNoSpots}>No spots within {radius}km.</Text>
                  <Text style={styles.uspNoSpotsSub}>Try expanding your radius!</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    paddingTop: 50,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchBar: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginRight: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  themeBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  catScroll: {
    paddingRight: 16,
  },
  catBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginRight: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  catBtnActive: {
    backgroundColor: Colors.primary,
  },
  catText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  catTextActive: {
    color: '#FFFFFF',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapBg: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  mapGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
  },
  mapGridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
  },
  userLocationDot: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#00C896',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    transform: [{ translateX: -8 }, { translateY: -8 }],
    zIndex: 5,
  },
  userLocationPulse: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 200, 150, 0.25)',
    left: -11,
    top: -11,
  },
  mapPin: {
    position: 'absolute',
    zIndex: 6,
  },
  pinBody: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  mapStyleContainer: {
    position: 'absolute',
    bottom: 120,
    left: 16,
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 17, 21, 0.85)',
    borderRadius: 12,
    padding: 3,
    zIndex: 8,
  },
  styleBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  styleBtnActive: {
    backgroundColor: Colors.primary,
  },
  styleText: {
    color: '#A0A5B5',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  styleTextActive: {
    color: '#FFFFFF',
  },
  zoomContainer: {
    position: 'absolute',
    bottom: 120,
    right: 16,
    backgroundColor: 'rgba(15, 17, 21, 0.85)',
    borderRadius: 12,
    padding: 4,
    zIndex: 8,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uspFloatBtnContainer: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    zIndex: 9,
  },
  uspFloatBtn: {
    height: 56,
    borderRadius: 28,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  uspGradientBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    height: '100%',
  },
  uspBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 8,
  },
  fullScreenMapContainer: {
    flex: 1,
  },
  mapOverlayHeaderSafeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  mapOverlayTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  mapCloseBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  mapRadiusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    paddingHorizontal: 12,
    height: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  mapOverlayRightPanel: {
    position: 'absolute',
    top: 100,
    right: 16,
    zIndex: 10,
    alignItems: 'flex-end',
  },
  verticalRadiusPill: {
    alignItems: 'center',
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  verticalRadiusChip: {
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 16,
    marginBottom: 8,
    minWidth: 44,
    alignItems: 'center',
  },
  verticalRadiusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  locateMeBtn: {
    marginTop: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  radiusChipMapActive: {
    backgroundColor: Colors.primary,
  },
  radiusTextMap: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  radiusTextMapActive: {
    color: '#FFFFFF',
  },
  mapOverlayBottom: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  uspCardsScroll: {
    paddingHorizontal: 16,
  },
  uspPlaceCardWrapper: {
    width: width * 0.75,
    marginRight: 16,
  },
  uspPlaceCard: {
    overflow: 'hidden',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  uspCardImg: {
    height: 120,
    width: '100%',
  },
  uspCardBody: {
    padding: 12,
  },
  uspPlaceName: {
    fontSize: 15,
    fontWeight: '900',
  },
  uspCardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 184, 0, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 8,
  },
  uspCardRatingText: {
    color: '#FFB800',
    fontWeight: 'bold',
    fontSize: 11,
    marginLeft: 4,
  },
  uspPlaceMeta: {
    color: '#8A92A6',
    fontSize: 12,
    marginTop: 4,
  },
  uspPlaceCardEmpty: {
    width: width * 0.8,
    height: 160,
    marginRight: 16,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  uspNoSpots: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  uspNoSpotsSub: {
    color: '#8A92A6',
    fontSize: 12,
    marginTop: 4,
  },
  mapInfoCard: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    padding: 12,
    zIndex: 12,
  },
  mapInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapInfoTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  mapInfoCategory: {
    color: '#A0A5B5',
    fontSize: 10,
    marginTop: 2,
  },
  mapInfoGoBtn: {
    backgroundColor: Colors.primary,
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  mapInfoClose: {
    padding: 4,
  },
  feedScroll: {
    flex: 1,
  },
  feedContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  horizontalScroll: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  trendingCard: {
    width: width * 0.65,
    height: 180,
    marginRight: 16,
    borderRadius: 24,
    overflow: 'hidden',
  },
  trendingCardImg: {
    width: '100%',
    height: '100%',
  },
  trendingCardOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 14,
  },
  trendingCardBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.85)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  trendingBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  trendingCardName: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 15,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  trendingCardMeta: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  gemRowCard: {
    flexDirection: 'row',
    padding: 10,
    marginBottom: 14,
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
  },
  gemImgWrapper: {
    position: 'relative',
    width: 84,
    height: 84,
  },
  gemRowImg: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  gemRatingPill: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(9, 13, 22, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  gemRatingText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
    marginLeft: 3,
  },
  gemRowBody: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  gemCategoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  gemCategoryText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  gemDistText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
  },
  gemRowName: {
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 4,
  },
  gemRowAddress: {
    color: '#64748B',
    fontSize: 11,
  },
});
export default HomeScreen;
