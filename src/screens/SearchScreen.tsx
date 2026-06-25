import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, ScrollView, TouchableOpacity, Dimensions, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { calculateDistance, Place } from '../services/firebase';
import GlassCard from '../components/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

const { width } = Dimensions.get('window');

interface SearchScreenProps {
  onSelectPlace: (placeId: string) => void;
  userCoords: { latitude: number; longitude: number };
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ onSelectPlace, userCoords }) => {
  const { places, theme, triggerHaptic, user, leaderboard } = useApp();
  const isDark = theme === 'dark';

  const getUploaderAvatar = (submittedBy: string) => {
    if (user && user.username === submittedBy) {
      return user.profilePicture;
    }
    const matched = leaderboard.find(l => l.username === submittedBy);
    if (matched) {
      return matched.profilePicture;
    }
    return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
  };

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [maxDistance, setMaxDistance] = useState<number>(20); // default 20km max
  const [minRating, setMinRating] = useState<number>(0);
  const [parkingRequired, setParkingRequired] = useState(false);
  const [familyRequired, setFamilyRequired] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    'Food', 'Cafes', 'Parks', 'Viewpoints', 'Gaming', 
    'Malls', 'Theaters', 'Shopping', 'Street Food', 
    'Photography Spots', 'Hidden Gems'
  ];

  // Filter spots
  const filteredPlaces = places.filter(place => {
    // Only search approved locations
    if (place.status !== 'Approved') return false;

    // Query match
    if (query && !place.name.toLowerCase().includes(query.toLowerCase()) && 
        !place.description.toLowerCase().includes(query.toLowerCase()) &&
        !place.address.toLowerCase().includes(query.toLowerCase())) {
      return false;
    }

    // Category match
    if (selectedCategory && place.category !== selectedCategory) {
      return false;
    }

    // Distance match
    const dist = calculateDistance(
      userCoords.latitude,
      userCoords.longitude,
      place.coordinates.latitude,
      place.coordinates.longitude
    );
    if (dist > maxDistance) {
      return false;
    }

    // Rating match
    if (place.overallRating < minRating) {
      return false;
    }

    // Amenities
    if (parkingRequired && !place.parkingAvailable) return false;
    if (familyRequired && !place.familyFriendly) return false;

    return true;
  });

  return (
    <View style={[styles.container, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}>
      {/* Search Header */}
      <View style={styles.header}>
        <View style={[
          styles.searchBarContainer, 
          { 
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(99, 102, 241, 0.12)',
            borderWidth: 1 
          }
        ]}>
          <Ionicons name="search" size={20} color={isDark ? '#A0A5B5' : '#4E5464'} style={styles.searchIcon} />
          <TextInput
            placeholder="Search Hyderabad's best spots..."
            placeholderTextColor={isDark ? '#5B6275' : '#8A92A6'}
            value={query}
            onChangeText={setQuery}
            style={[styles.searchInput, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { triggerHaptic(); setQuery(''); }}>
              <Ionicons name="close-circle" size={18} color={isDark ? '#A0A5B5' : '#4E5464'} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity 
          style={[
            styles.filterBtn, 
            { 
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)',
              borderColor: showFilters ? Colors.primary : (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(99, 102, 241, 0.12)'),
              borderWidth: 1
            }
          ]}
          onPress={() => { triggerHaptic(); setShowFilters(!showFilters); }}
        >
          <Ionicons name="options" size={22} color={showFilters ? Colors.primary : (isDark ? '#FFFFFF' : '#1A1D24')} />
        </TouchableOpacity>
      </View>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <GlassCard style={styles.filtersPanel}>
          <Text style={[styles.filterSectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Max Distance: {maxDistance} km</Text>
          <View style={styles.sliderMock}>
            {[5, 10, 20, 50].map((dist) => {
              const isActive = maxDistance === dist;
              return (
                <TouchableOpacity 
                  key={dist} 
                  style={[
                    styles.distanceChip, 
                    isActive ? { backgroundColor: Colors.primary } : { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)' }
                  ]}
                  onPress={() => { triggerHaptic(); setMaxDistance(dist); }}
                >
                  <Text style={[styles.chipText, isActive ? { color: '#FFFFFF' } : { color: isDark ? '#A0A5B5' : '#4E5464' }]}>{dist}km</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.filterSectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Minimum Rating</Text>
          <View style={styles.ratingRow}>
            {[0, 3.5, 4.0, 4.5].map((rate) => {
              const isActive = minRating === rate;
              return (
                <TouchableOpacity 
                  key={rate} 
                  style={[
                    styles.ratingChip, 
                    isActive ? { backgroundColor: Colors.primary } : { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)' }
                  ]}
                  onPress={() => { triggerHaptic(); setMinRating(rate); }}
                >
                  <Text style={[styles.chipText, isActive ? { color: '#FFFFFF' } : { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
                    {rate === 0 ? 'Any' : `⭐ ${rate}+`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.togglesRow}>
            <TouchableOpacity 
              style={[
                styles.toggleBadge, 
                parkingRequired ? { backgroundColor: Colors.success } : { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)' }
              ]}
              onPress={() => { triggerHaptic(); setParkingRequired(!parkingRequired); }}
            >
              <Ionicons name="car" size={16} color={parkingRequired ? '#FFFFFF' : '#FFB800'} style={{ marginRight: 4 }} />
              <Text style={[styles.toggleBadgeText, { color: parkingRequired ? '#FFFFFF' : (isDark ? '#A0A5B5' : '#4E5464') }]}>Parking Available</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.toggleBadge, 
                familyRequired ? { backgroundColor: Colors.primary } : { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)' }
              ]}
              onPress={() => { triggerHaptic(); setFamilyRequired(!familyRequired); }}
            >
              <Ionicons name="people" size={16} color={familyRequired ? '#FFFFFF' : '#00C896'} style={{ marginRight: 4 }} />
              <Text style={[styles.toggleBadgeText, { color: familyRequired ? '#FFFFFF' : (isDark ? '#A0A5B5' : '#4E5464') }]}>Family Friendly</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      )}

      {/* Horizontal Categories Scroll */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {(() => {
            const isAllActive = !selectedCategory;
            return (
              <TouchableOpacity 
                onPress={() => { triggerHaptic(); setSelectedCategory(null); }}
                activeOpacity={0.8}
              >
                {isAllActive ? (
                  <LinearGradient
                    colors={Colors.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.catChip}
                  >
                    <Text style={[styles.catChipText, { color: '#FFFFFF' }]}>All</Text>
                  </LinearGradient>
                ) : (
                  <View style={[
                    styles.catChip, 
                    { 
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)', 
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(99, 102, 241, 0.12)', 
                      borderWidth: 1 
                    }
                  ]}>
                    <Text style={[styles.catChipText, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>All</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })()}
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <TouchableOpacity 
                key={cat} 
                onPress={() => { triggerHaptic(); setSelectedCategory(cat); }}
                activeOpacity={0.8}
              >
                {isActive ? (
                  <LinearGradient
                    colors={Colors.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.catChip}
                  >
                    <Text style={[styles.catChipText, { color: '#FFFFFF' }]}>{cat}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[
                    styles.catChip, 
                    { 
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)', 
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(99, 102, 241, 0.12)', 
                      borderWidth: 1 
                    }
                  ]}>
                    <Text style={[styles.catChipText, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>{cat}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Search Results */}
      <ScrollView contentContainerStyle={styles.resultsContainer}>
        <Text style={[styles.resultsCount, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
          Found {filteredPlaces.length} spots
        </Text>

        {filteredPlaces.map((place) => {
          const distance = calculateDistance(
            userCoords.latitude,
            userCoords.longitude,
            place.coordinates.latitude,
            place.coordinates.longitude
          );

          return (
            <TouchableOpacity 
              key={place.id} 
              activeOpacity={0.9} 
              onPress={() => onSelectPlace(place.id)}
            >
              <GlassCard style={{ marginBottom: 16 }}>
                <View style={[
                  styles.placeCard, 
                  { 
                    backgroundColor: 'transparent',
                    borderColor: 'transparent',
                    borderWidth: 0,
                    marginBottom: 0,
                  }
                ]}>
                  <View style={styles.cardRow}>
                    <View style={styles.cardDetails}>
                      <View style={styles.badgeRow}>
                        <View style={styles.categoryBadge}>
                          <Text style={styles.categoryBadgeText}>{place.category}</Text>
                        </View>
                        <Text style={styles.distanceText}>📍 {distance} km away</Text>
                      </View>
                      <Text style={[styles.placeName, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{place.name}</Text>
                      <Text style={styles.placeAddress} numberOfLines={1}>{place.address}</Text>
                      <View style={styles.ratingRowBottom}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Text style={styles.ratingText}>⭐ {place.overallRating || 'New'}</Text>
                          <Text style={styles.reviewsCountText}>({place.reviewsCount} reviews)</Text>
                        </View>
                        <View style={styles.searchUploader}>
                          <Image source={{ uri: getUploaderAvatar(place.submittedBy) }} style={styles.searchUploaderAvatar} />
                          <Text style={styles.searchUploaderText} numberOfLines={1}>Uploaded by @{place.submittedBy}</Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.imgWrapper}>
                      <Image source={{ uri: place.coverImage }} style={styles.imgPlaceholder} />
                    </View>
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          );
        })}

        {filteredPlaces.length === 0 && (
          <GlassCard style={{ padding: 24, alignItems: 'center' }}>
            <View style={[styles.emptyContainer, { marginTop: 0 }]}>
              <Ionicons name="search-outline" size={64} color={isDark ? '#232732' : '#EAECEF'} />
              <Text style={[styles.emptyTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>No Spots Found</Text>
              <Text style={styles.emptySubtitle}>Try expanding your search query or adjusting filters.</Text>
            </View>
          </GlassCard>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  searchBarContainer: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginRight: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  filterBtn: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnActive: {
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  filtersPanel: {
    marginHorizontal: 16,
    padding: 16,
    marginBottom: 12,
  },
  filterSectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sliderMock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  distanceChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  ratingChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 10,
  },
  activeChip: {
    backgroundColor: Colors.primary,
  },
  chipText: {
    color: '#A0A5B5',
    fontSize: 11,
    fontWeight: 'bold',
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  ratingRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  togglesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  toggleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    flex: 0.48,
    justifyContent: 'center',
  },
  activeToggleBadge: {
    backgroundColor: Colors.success,
  },
  toggleBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  activeToggleBadgeText: {
    color: '#FFFFFF',
  },
  categoriesContainer: {
    marginBottom: 12,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
  },
  catChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: Colors.primary,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  catChipTextActive: {
    color: '#FFFFFF',
  },
  resultsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  resultsCount: {
    fontSize: 12,
    marginBottom: 12,
  },
  placeCard: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 24,
    borderWidth: 1,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardDetails: {
    flex: 1,
    paddingRight: 16,
    justifyContent: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.18)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  categoryBadgeText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  distanceText: {
    color: '#8A92A6',
    fontSize: 11,
    fontWeight: '600',
  },
  placeName: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  placeAddress: {
    color: '#8A92A6',
    fontSize: 12,
    marginBottom: 10,
  },
  ratingRowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchUploader: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 140,
  },
  searchUploaderAvatar: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 4,
  },
  searchUploaderText: {
    fontSize: 9,
    color: '#8A92A6',
    fontWeight: '500',
  },
  ratingText: {
    color: '#FFB800',
    fontWeight: 'bold',
    fontSize: 13,
    marginRight: 6,
  },
  reviewsCountText: {
    color: '#8A92A6',
    fontSize: 12,
    fontWeight: '500',
  },
  imgWrapper: {
    width: 96,
    height: 96,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imgPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1E2229',
    borderRadius: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 4,
  },
  emptySubtitle: {
    color: '#5B6275',
    fontSize: 12,
    textAlign: 'center',
  },
});
export default SearchScreen;
