import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Dimensions, TextInput, Modal, Image, ImageBackground, Linking, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

const { width } = Dimensions.get('window');

interface ProfileScreenProps {
  onSelectPlace: (placeId: string) => void;
  onOpenAdmin: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onSelectPlace, onOpenAdmin }) => {
  const { user, collections, leaderboard, places, createCollection, updateProfile, logout, theme, toggleTheme, triggerHaptic } = useApp();
  const isDark = theme === 'dark';

  const [activeTab, setActiveTab] = useState<'collections' | 'leaderboard'>('collections');
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);
  const [pointsHelpVisible, setPointsHelpVisible] = useState(false);
  const [levelHelpVisible, setLevelHelpVisible] = useState(false);
  const [savedPlacesModalVisible, setSavedPlacesModalVisible] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [selectedPlaceIds, setSelectedPlaceIds] = useState<string[]>([]);
  
  // Edit Profile States
  const [tempName, setTempName] = useState(user?.name || '');
  const [tempProfilePic, setTempProfilePic] = useState(user?.profilePicture || '');
  const [tempCoverPhoto, setTempCoverPhoto] = useState(user?.coverPhoto || '');
  const [tempBio, setTempBio] = useState(user?.bio || '');
  const [tempYoutube, setTempYoutube] = useState(user?.socialLinks?.youtube || '');
  const [tempInstagram, setTempInstagram] = useState(user?.socialLinks?.instagram || '');
  const [tempFacebook, setTempFacebook] = useState(user?.socialLinks?.facebook || '');
  const [tempEmail, setTempEmail] = useState(user?.socialLinks?.email || '');

  const pickImage = async (setter: (uri: string) => void, useCamera: boolean, aspect: [number, number]) => {
    triggerHaptic();
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect,
      quality: 0.8,
    };
    
    let result;
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        alert('Camera permission needed!');
        return;
      }
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alert('Gallery permission needed!');
        return;
      }
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled) {
      setter(result.assets[0].uri);
    }
  };

  if (!user) return null;

  // Calculate user XP progress (levels are per 1000 XP)
  const currentXP = user.reputationPoints;
  const levelMinXP = Math.floor(currentXP / 1000) * 1000;
  const levelMaxXP = levelMinXP + 1000;
  const progressPercent = ((currentXP - levelMinXP) / 1000) * 100;
  const currentLevelNumber = Math.floor(currentXP / 1000) + 1;

  const handleCreateCollection = () => {
    if (!newColName) return;
    triggerHaptic();
    createCollection(newColName, newColDesc, selectedPlaceIds);
    setNewColName('');
    setNewColDesc('');
    setSelectedPlaceIds([]);
    setCreateModalVisible(false);
  };

  const togglePlaceInCollection = (placeId: string) => {
    triggerHaptic();
    setSelectedPlaceIds(prev => 
      prev.includes(placeId) ? prev.filter(id => id !== placeId) : [...prev, placeId]
    );
  };

  const handleUpdateProfile = () => {
    triggerHaptic();
    updateProfile({
      name: tempName,
      profilePicture: tempProfilePic,
      coverPhoto: tempCoverPhoto,
      bio: tempBio,
      socialLinks: {
        youtube: tempYoutube,
        instagram: tempInstagram,
        facebook: tempFacebook,
        email: tempEmail,
      }
    });
    setEditProfileModalVisible(false);
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Redesigned Cover Banner Header */}
      <View style={styles.coverBannerContainer}>
        {user.coverPhoto ? (
          <Image source={{ uri: user.coverPhoto }} style={styles.coverBanner} />
        ) : (
          <LinearGradient 
            colors={Colors.gradient} 
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.coverBanner}
          />
        )}
        <Image source={{ uri: user.profilePicture }} style={[styles.avatarRedesign, { borderColor: isDark ? Colors.dark.background : Colors.light.background }]} />
      </View>

      <View style={styles.profileBody}>
        {/* Profile Details Container */}
        <View style={styles.profileDetailsContainer}>
          <View style={styles.profileHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{user.name}</Text>
              <Text style={styles.profileUsername}>@{user.username}</Text>
            </View>
            <View style={styles.socialLinksRow}>
              {user.socialLinks?.youtube ? (
                <TouchableOpacity onPress={() => Linking.openURL(user.socialLinks!.youtube!)}>
                  <Ionicons name="logo-youtube" size={32} color="#FF0000" style={styles.socialIcon} />
                </TouchableOpacity>
              ) : null}
              {user.socialLinks?.instagram ? (
                <TouchableOpacity onPress={() => Linking.openURL(user.socialLinks!.instagram!)}>
                  <Ionicons name="logo-instagram" size={32} color="#E1306C" style={styles.socialIcon} />
                </TouchableOpacity>
              ) : null}
              {user.socialLinks?.facebook ? (
                <TouchableOpacity onPress={() => Linking.openURL(user.socialLinks!.facebook!)}>
                  <Ionicons name="logo-facebook" size={32} color="#1877F2" style={styles.socialIcon} />
                </TouchableOpacity>
              ) : null}
              {user.socialLinks?.email ? (
                <TouchableOpacity onPress={() => Linking.openURL(`mailto:${user.socialLinks!.email}`)}>
                  <Ionicons name="mail" size={32} color={isDark ? '#FFFFFF' : '#1A1D24'} style={styles.socialIcon} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
          
          {/* Tier badge indicator */}
          <View style={styles.tierBadgeRow}>
            <LinearGradient 
              colors={Colors.gradient} 
              start={{ x: 0, y: 0 }} 
              end={{ x: 1, y: 0 }}
              style={styles.tierGradientBadge}
            >
              <Ionicons name="sparkles" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
              <Text style={styles.levelBadgeText}>{user.badge}</Text>
            </LinearGradient>
          </View>

          <Text style={[styles.bio, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>{user.bio}</Text>

          {/* Edit Profile & Logout Action Buttons */}
          <View style={styles.profileActionsColumn}>
            {user.role === 'admin' && (
              <TouchableOpacity 
                style={[
                  styles.actionBtnWide, 
                  { 
                    backgroundColor: isDark ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)',
                    borderColor: isDark ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.15)',
                    borderWidth: 1,
                    marginBottom: 10,
                  }
                ]} 
                onPress={() => { triggerHaptic(); onOpenAdmin(); }}
              >
                <Ionicons name="shield-checkmark" size={18} color={Colors.primary} style={{ marginRight: 8 }} />
                <Text style={[styles.actionBtnTextPrimary, { color: Colors.primary }]}>Admin Dashboard</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              style={[
                styles.actionBtnWide, 
                { 
                  backgroundColor: isDark ? '#232732' : '#F2F4F7',
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                  borderWidth: 1,
                }
              ]} 
              onPress={() => { 
                triggerHaptic(); 
                setSettingsModalVisible(true); 
              }}
            >
              <Ionicons name="settings-outline" size={18} color={isDark ? '#FFFFFF' : '#1A1D24'} style={{ marginRight: 8 }} />
              <Text style={[styles.actionBtnTextPrimary, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>

      {/* Premium Stats Grid Row */}
      <View style={styles.statsGridRow}>
        <GlassCard style={{ flex: 1, marginRight: 6 }}>
          <View style={[
            styles.statCell, 
            {
              backgroundColor: 'transparent',
              borderColor: 'transparent',
              borderWidth: 0,
            }
          ]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <Text style={[styles.statLabel, { marginBottom: 0 }]}>Points</Text>
              <TouchableOpacity onPress={() => { triggerHaptic(); setPointsHelpVisible(true); }} style={{ marginLeft: 6, padding: 2 }}>
                <Ionicons name="help-circle-outline" size={14} color={isDark ? '#A0A5B5' : '#5B6275'} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.statValue, { color: '#FFB800' }]}>{user.reputationPoints} XP</Text>
          </View>
        </GlassCard>

        <GlassCard style={{ flex: 1, marginRight: 6 }}>
          <View style={[
            styles.statCell,
            {
              backgroundColor: 'transparent',
              borderColor: 'transparent',
              borderWidth: 0,
            }
          ]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <Text style={[styles.statLabel, { marginBottom: 0 }]}>Level</Text>
              <TouchableOpacity onPress={() => { triggerHaptic(); setLevelHelpVisible(true); }} style={{ marginLeft: 6, padding: 2 }}>
                <Ionicons name="help-circle-outline" size={14} color={isDark ? '#A0A5B5' : '#5B6275'} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.statValue, { color: Colors.success }]}>Tier {currentLevelNumber}</Text>
          </View>
        </GlassCard>

        <GlassCard style={{ flex: 1 }}>
          <TouchableOpacity 
            style={[
              styles.statCell,
              {
                backgroundColor: 'transparent',
                borderColor: 'transparent',
                borderWidth: 0,
              }
            ]}
            onPress={() => { triggerHaptic(); setSavedPlacesModalVisible(true); }}
          >
            <Text style={styles.statLabel}>Saved</Text>
            <Text style={[styles.statValue, { color: Colors.primary }]}>{user.savedPlaces.length} spots</Text>
          </TouchableOpacity>
        </GlassCard>
      </View>

      {/* Gamification Progress Bar Card */}
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 16 }}>
        <View style={[
          styles.xpCard,
          {
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            borderWidth: 0,
            marginBottom: 0,
            marginHorizontal: 0,
          }
        ]}>
          <View style={styles.xpTextRow}>
            <Text style={styles.xpLabel}>Tier Progress</Text>
            <Text style={styles.xpVal}>{currentXP} / {levelMaxXP} XP</Text>
          </View>
          <View style={[styles.xpBarBackground, { backgroundColor: isDark ? '#232732' : '#EAECEF' }]}>
            <LinearGradient 
              colors={Colors.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.xpBarFill, { width: `${progressPercent}%` }]} 
            />
          </View>
          <Text style={styles.xpSub}>Earn 1000 XP per tier by uploading spots (+25 XP) or leaving reviews (+10 XP).</Text>
        </View>
      </GlassCard>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'collections' && styles.tabBtnActive]}
          onPress={() => { triggerHaptic(); setActiveTab('collections'); }}
        >
          <Text style={[styles.tabBtnText, activeTab === 'collections' && styles.tabBtnTextActive, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
            My Collections
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'leaderboard' && styles.tabBtnActive]}
          onPress={() => { triggerHaptic(); setActiveTab('leaderboard'); }}
        >
          <Text style={[styles.tabBtnText, activeTab === 'leaderboard' && styles.tabBtnTextActive, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
            Hyderabad Leaderboard
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content: Collections */}
      {activeTab === 'collections' && (
        <View style={styles.collectionsSection}>
          <TouchableOpacity 
            style={[
              styles.addCollectionBtn,
              {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(99, 102, 241, 0.12)',
                borderWidth: 1,
              }
            ]}
            onPress={() => { triggerHaptic(); setCreateModalVisible(true); }}
          >
            <Ionicons name="add" size={20} color={Colors.primary} />
            <Text style={styles.addCollectionText}>Create New Collection</Text>
          </TouchableOpacity>

          {collections.map((col) => (
            <GlassCard key={col.id} style={{ marginBottom: 16, marginHorizontal: 16 }}>
              <View style={[
                styles.collectionCard,
                {
                  backgroundColor: 'transparent',
                  borderColor: 'transparent',
                  borderWidth: 0,
                  marginBottom: 0,
                  marginHorizontal: 0,
                }
              ]}>
                <ImageBackground source={{ uri: col.coverImage }} style={styles.collectionCover}>
                  <LinearGradient
                    colors={['rgba(9, 13, 22, 0.15)', 'rgba(9, 13, 22, 0.85)']}
                    style={styles.collectionOverlay}
                  >
                    <View style={styles.colHeaderRow}>
                      <Text style={styles.colTitle}>{col.name}</Text>
                      <View style={styles.colCountBadge}>
                        <Text style={styles.colCountText}>{col.placeIds.length} spots</Text>
                      </View>
                    </View>
                  </LinearGradient>
                </ImageBackground>
                <View style={styles.colDetailsRow}>
                  <Text style={styles.colDesc} numberOfLines={2}>{col.description}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colPlacesScroll}>
                    {col.placeIds.map((placeId) => {
                      const place = places.find(p => p.id === placeId);
                      if (!place) return null;
                      return (
                        <TouchableOpacity 
                          key={place.id}
                          style={styles.miniPlaceChip}
                          onPress={() => onSelectPlace(place.id)}
                        >
                          <Text style={styles.miniPlaceName}>{place.name}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              </View>
            </GlassCard>
          ))}
        </View>
      )}

      {/* Tab Content: Leaderboard */}
      {activeTab === 'leaderboard' && (
        <GlassCard style={{ marginHorizontal: 16, marginBottom: 16 }}>
          <View style={[
            styles.leaderboardCard,
            {
              backgroundColor: 'transparent',
              borderColor: 'transparent',
              borderWidth: 0,
              marginBottom: 0,
              marginHorizontal: 0,
            }
          ]}>
            <Text style={[styles.leadTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Top Hyderabad Curators</Text>
            <View style={styles.leadHeader}>
              <Text style={styles.colHeaderRank}>Rank</Text>
              <Text style={styles.colHeaderUser}>User</Text>
              <Text style={styles.colHeaderXP}>Points</Text>
            </View>
            {leaderboard.map((lead, idx) => {
              const rank = idx + 1;
              const rankColors = rank === 1 ? '#FFD700' : rank === 2 ? '#C0C0C0' : rank === 3 ? '#CD7F32' : '#64748B';
              const isSelf = lead.username === user.username;
              return (
                <View key={idx} style={[styles.leadRow, isSelf && styles.leadRowSelf]}>
                  <View style={[styles.rankBadge, { backgroundColor: rank <= 3 ? `${rankColors}15` : 'transparent' }]}>
                    <Text style={[styles.leadRankText, { color: rankColors }]}>#{rank}</Text>
                  </View>
                  <View style={styles.leadUserCell}>
                    <Image source={{ uri: lead.profilePicture }} style={styles.miniAvatar} />
                    <View>
                      <Text style={[styles.leadName, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>@{lead.username}</Text>
                      <Text style={styles.leadBadgeTextMini}>{lead.badge}</Text>
                    </View>
                  </View>
                  <Text style={styles.leadPoints}>{lead.points} XP</Text>
                </View>
              );
            })}
          </View>
        </GlassCard>
      )}

      {/* Modal: Create Collection */}
      <Modal visible={createModalVisible} animationType="slide" transparent>
        <TouchableOpacity 
          style={[styles.modalBg, { justifyContent: 'flex-end', paddingHorizontal: 0 }]} 
          activeOpacity={1} 
          onPress={() => setCreateModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={{ width: '100%' }}>
            <View style={{ backgroundColor: isDark ? '#12141A' : '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 }}>
              
              <View style={{ width: 40, height: 5, backgroundColor: isDark ? '#2A2D3A' : '#EAECEF', borderRadius: 3, alignSelf: 'center', marginBottom: 20 }} />
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Text style={{ fontSize: 24, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', letterSpacing: -0.5 }}>New Collection</Text>
                <TouchableOpacity onPress={() => setCreateModalVisible(false)} style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', padding: 6, borderRadius: 20 }}>
                  <Ionicons name="close" size={20} color={isDark ? '#A0A5B5' : '#5B6275'} />
                </TouchableOpacity>
              </View>

              <TextInput
                placeholder="Collection Name (e.g. Hyderabad Biryani Tour)"
                placeholderTextColor={isDark ? '#5B6275' : '#A0A5B5'}
                value={newColName}
                onChangeText={setNewColName}
                style={[styles.modalInput, { backgroundColor: isDark ? '#1A1D24' : '#F7F8FA', color: isDark ? '#FFFFFF' : '#1A1D24', borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', borderWidth: 1 }]}
              />

              <TextInput
                placeholder="Short Description"
                placeholderTextColor={isDark ? '#5B6275' : '#A0A5B5'}
                value={newColDesc}
                onChangeText={setNewColDesc}
                style={[styles.modalInput, { backgroundColor: isDark ? '#1A1D24' : '#F7F8FA', color: isDark ? '#FFFFFF' : '#1A1D24', borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', borderWidth: 1 }]}
              />

              <Text style={[styles.selectPlacesTitle, { color: isDark ? '#A0A5B5' : '#5B6275', marginBottom: 12 }]}>Select Spots to Add:</Text>
              <ScrollView style={{ maxHeight: 200, marginBottom: 20 }} showsVerticalScrollIndicator={false}>
                {places.filter(p => p.status === 'Approved').map((p) => {
                  const isSelected = selectedPlaceIds.includes(p.id);
                  return (
                    <TouchableOpacity 
                      key={p.id}
                      style={[
                        styles.selectPlaceRow, 
                        isSelected && { backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : 'rgba(99, 102, 241, 0.1)' },
                        { padding: 12, borderRadius: 12, marginBottom: 8, borderBottomWidth: 0, backgroundColor: isDark ? '#1A1D24' : '#F7F8FA' }
                      ]}
                      onPress={() => togglePlaceInCollection(p.id)}
                    >
                      <Text style={{ color: isDark ? '#FFFFFF' : '#1A1D24', flex: 1, fontWeight: isSelected ? 'bold' : 'normal' }}>{p.name}</Text>
                      <Ionicons 
                        name={isSelected ? "checkbox" : "square-outline"} 
                        size={22} 
                        color={isSelected ? Colors.primary : (isDark ? "#5B6275" : "#A0A5B5")} 
                      />
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <TouchableOpacity style={{ borderRadius: 16, overflow: 'hidden' }} onPress={handleCreateCollection}>
                <LinearGradient
                  colors={Colors.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ paddingVertical: 16, alignItems: 'center' }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 }}>Create Collection</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Modal: Edit Profile */}
      <Modal visible={editProfileModalVisible} animationType="slide" transparent>
        <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#12141A' : '#F7F8FA' }}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            style={[styles.editProfileOverlay, { backgroundColor: isDark ? '#12141A' : '#F7F8FA' }]}
          >
            <View style={[styles.editProfileContainer, { backgroundColor: isDark ? '#12141A' : '#F7F8FA', height: '100%', borderTopLeftRadius: 0, borderTopRightRadius: 0 }]}>
            
            {/* Header */}
            <View style={[styles.editProfileHeader, { borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
              <TouchableOpacity onPress={() => setEditProfileModalVisible(false)} style={styles.editHeaderBtn}>
                <Text style={[styles.editHeaderCancel, { color: isDark ? '#A0A5B5' : '#5B6275' }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.editHeaderTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Edit Profile</Text>
              <TouchableOpacity onPress={handleUpdateProfile} style={styles.editHeaderBtn}>
                <Text style={styles.editHeaderSave}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
              
              {/* Visuals Section (Cover + Avatar) */}
              <View style={styles.editVisualsSection}>
                <View style={styles.editCoverContainer}>
                  {tempCoverPhoto ? (
                    <Image source={{ uri: tempCoverPhoto }} style={styles.editCoverImg} />
                  ) : (
                    <LinearGradient colors={Colors.gradient} start={{x:0, y:0}} end={{x:1, y:1}} style={styles.editCoverImg} />
                  )}
                  <View style={styles.editImageOverlayRow}>
                    <TouchableOpacity style={styles.editImgCircleBtn} onPress={() => pickImage(setTempCoverPhoto, false, [16, 9])}>
                      <Ionicons name="images" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.editImgCircleBtn} onPress={() => pickImage(setTempCoverPhoto, true, [16, 9])}>
                      <Ionicons name="camera" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={[styles.editAvatarWrapper, { borderColor: isDark ? '#12141A' : '#F7F8FA' }]}>
                  <Image source={{ uri: tempProfilePic || user.profilePicture }} style={styles.editAvatarImg} />
                  <View style={styles.editAvatarActionRow}>
                     <TouchableOpacity style={styles.editImgCircleBtnSmall} onPress={() => pickImage(setTempProfilePic, false, [1, 1])}>
                      <Ionicons name="images" size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.editImgCircleBtnSmall} onPress={() => pickImage(setTempProfilePic, true, [1, 1])}>
                      <Ionicons name="camera" size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Form Sections */}
              <View style={styles.editFormSection}>
                <Text style={[styles.editSectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Basic Info</Text>
                
                <View style={[styles.editInputGroup, { backgroundColor: isDark ? '#1A1D24' : '#FFFFFF' }]}>
                  <Text style={styles.editInputLabel}>Name</Text>
                  <TextInput
                    style={[styles.editTextInput, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}
                    value={tempName}
                    onChangeText={setTempName}
                    placeholder="Your Name"
                    placeholderTextColor="#5B6275"
                  />
                </View>

                <View style={[styles.editInputGroup, { backgroundColor: isDark ? '#1A1D24' : '#FFFFFF' }]}>
                  <Text style={styles.editInputLabel}>Bio</Text>
                  <TextInput
                    style={[styles.editTextInput, { color: isDark ? '#FFFFFF' : '#1A1D24', height: 80, textAlignVertical: 'top' }]}
                    value={tempBio}
                    onChangeText={setTempBio}
                    placeholder="Tell others about yourself..."
                    placeholderTextColor="#5B6275"
                    multiline
                  />
                </View>

                <Text style={[styles.editSectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24', marginTop: 24 }]}>Social Links</Text>

                <View style={[styles.editSocialGroup, { backgroundColor: isDark ? '#1A1D24' : '#FFFFFF' }]}>
                  <View style={styles.editSocialRow}>
                    <Ionicons name="logo-youtube" size={20} color="#FF0000" style={styles.editSocialIcon} />
                    <TextInput
                      style={[styles.editSocialInput, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}
                      value={tempYoutube}
                      onChangeText={setTempYoutube}
                      placeholder="YouTube URL"
                      placeholderTextColor="#5B6275"
                    />
                  </View>
                  <View style={[styles.editDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />
                  <View style={styles.editSocialRow}>
                    <Ionicons name="logo-instagram" size={20} color="#E1306C" style={styles.editSocialIcon} />
                    <TextInput
                      style={[styles.editSocialInput, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}
                      value={tempInstagram}
                      onChangeText={setTempInstagram}
                      placeholder="Instagram URL"
                      placeholderTextColor="#5B6275"
                    />
                  </View>
                  <View style={[styles.editDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />
                  <View style={styles.editSocialRow}>
                    <Ionicons name="logo-facebook" size={20} color="#1877F2" style={styles.editSocialIcon} />
                    <TextInput
                      style={[styles.editSocialInput, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}
                      value={tempFacebook}
                      onChangeText={setTempFacebook}
                      placeholder="Facebook URL"
                      placeholderTextColor="#5B6275"
                    />
                  </View>
                  <View style={[styles.editDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />
                  <View style={styles.editSocialRow}>
                    <Ionicons name="mail" size={20} color={isDark ? '#A0A5B5' : '#5B6275'} style={styles.editSocialIcon} />
                    <TextInput
                      style={[styles.editSocialInput, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}
                      value={tempEmail}
                      onChangeText={setTempEmail}
                      placeholder="Email Address"
                      placeholderTextColor="#5B6275"
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

              </View>

            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      </Modal>

      {/* Modal: Points Help (Bottom Sheet Redesign) */}
      <Modal visible={pointsHelpVisible} animationType="slide" transparent>
        <TouchableOpacity 
          style={[styles.modalBg, { justifyContent: 'flex-end', paddingHorizontal: 0 }]} 
          activeOpacity={1} 
          onPress={() => setPointsHelpVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={{ width: '100%' }}>
            <View style={{ backgroundColor: isDark ? '#12141A' : '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 40, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 }}>
              
              <View style={{ width: 40, height: 5, backgroundColor: isDark ? '#2A2D3A' : '#EAECEF', borderRadius: 3, alignSelf: 'center', marginBottom: 20 }} />
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontSize: 24, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', letterSpacing: -0.5 }}>How Points Work</Text>
                <TouchableOpacity onPress={() => setPointsHelpVisible(false)} style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', padding: 6, borderRadius: 20 }}>
                  <Ionicons name="close" size={20} color={isDark ? '#A0A5B5' : '#5B6275'} />
                </TouchableOpacity>
              </View>
              
              <Text style={{ fontSize: 15, color: isDark ? '#A0A5B5' : '#4E5464', marginBottom: 28, lineHeight: 22 }}>
                Earn Experience Points (XP) by contributing to the community! Level up to unlock exclusive badges and early access to features.
              </Text>
              
              <View style={{ gap: 20, marginBottom: 32 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(16, 185, 129, 0.2)', 'rgba(16, 185, 129, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="add-circle" size={24} color={Colors.success} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Upload a Spot</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>Share a hidden gem</Text>
                  </View>
                  <View style={{ backgroundColor: 'rgba(255, 184, 0, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 15, fontWeight: '900', color: '#FFB800' }}>+25 XP</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(99, 102, 241, 0.2)', 'rgba(99, 102, 241, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="star" size={24} color={Colors.primary} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Leave a Review</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>Help others decide</Text>
                  </View>
                  <View style={{ backgroundColor: 'rgba(255, 184, 0, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 15, fontWeight: '900', color: '#FFB800' }}>+10 XP</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(239, 68, 68, 0.2)', 'rgba(239, 68, 68, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="heart" size={24} color={Colors.danger} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Get Likes</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>When others like your review</Text>
                  </View>
                  <View style={{ backgroundColor: 'rgba(255, 184, 0, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 15, fontWeight: '900', color: '#FFB800' }}>+2 XP</Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity onPress={() => setPointsHelpVisible(false)}>
                <LinearGradient
                  colors={Colors.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ paddingVertical: 16, borderRadius: 16, alignItems: 'center' }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 }}>Got it!</Text>
                </LinearGradient>
              </TouchableOpacity>
              
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Modal: Level Help (Bottom Sheet Redesign) */}
      <Modal visible={levelHelpVisible} animationType="slide" transparent>
        <TouchableOpacity 
          style={[styles.modalBg, { justifyContent: 'flex-end', paddingHorizontal: 0 }]} 
          activeOpacity={1} 
          onPress={() => setLevelHelpVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={{ width: '100%' }}>
            <View style={{ backgroundColor: isDark ? '#12141A' : '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 40, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 }}>
              
              <View style={{ width: 40, height: 5, backgroundColor: isDark ? '#2A2D3A' : '#EAECEF', borderRadius: 3, alignSelf: 'center', marginBottom: 20 }} />
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontSize: 24, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', letterSpacing: -0.5 }}>Tier Levels</Text>
                <TouchableOpacity onPress={() => setLevelHelpVisible(false)} style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', padding: 6, borderRadius: 20 }}>
                  <Ionicons name="close" size={20} color={isDark ? '#A0A5B5' : '#5B6275'} />
                </TouchableOpacity>
              </View>
              
              <Text style={{ fontSize: 15, color: isDark ? '#A0A5B5' : '#4E5464', marginBottom: 28, lineHeight: 22 }}>
                Gain XP to level up your Tier. Higher Tiers give you more credibility, early access to new features, and premium badges!
              </Text>
              
              <View style={{ gap: 20, marginBottom: 32 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(99, 102, 241, 0.2)', 'rgba(99, 102, 241, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="compass" size={24} color={Colors.primary} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Tier 1: Explorer</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>Just starting out</Text>
                  </View>
                  <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: isDark ? '#A0A5B5' : '#5B6275' }}>0 XP</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(16, 185, 129, 0.2)', 'rgba(16, 185, 129, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="map" size={24} color={Colors.success} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Tier 2: Scout</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>You know your way around</Text>
                  </View>
                  <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: isDark ? '#A0A5B5' : '#5B6275' }}>400 XP</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(255, 184, 0, 0.2)', 'rgba(255, 184, 0, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="star" size={24} color="#FFB800" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Tier 3: Guide</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>A trusted local</Text>
                  </View>
                  <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: isDark ? '#A0A5B5' : '#5B6275' }}>800 XP</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(239, 68, 68, 0.2)', 'rgba(239, 68, 68, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="flame" size={24} color={Colors.danger} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Tier 4: Local Legend</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>Everyone knows you</Text>
                  </View>
                  <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: isDark ? '#A0A5B5' : '#5B6275' }}>1200 XP</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={['rgba(168, 85, 247, 0.2)', 'rgba(168, 85, 247, 0.05)']} style={{ width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                    <Ionicons name="diamond" size={24} color="#A855F7" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 2 }}>Tier 5: Nearbyy Star</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#A0A5B5' : '#5B6275' }}>The ultimate curator</Text>
                  </View>
                  <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: isDark ? '#A0A5B5' : '#5B6275' }}>1600+ XP</Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity onPress={() => setLevelHelpVisible(false)}>
                <LinearGradient
                  colors={Colors.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ paddingVertical: 16, borderRadius: 16, alignItems: 'center' }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 }}>Got it!</Text>
                </LinearGradient>
              </TouchableOpacity>
              
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Saved Places Modal */}
      <Modal visible={savedPlacesModalVisible} animationType="slide" transparent>
        <TouchableOpacity 
          style={[styles.modalBg, { justifyContent: 'flex-end', paddingHorizontal: 0 }]} 
          activeOpacity={1} 
          onPress={() => setSavedPlacesModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={{ width: '100%' }}>
            <View style={{ backgroundColor: isDark ? '#12141A' : '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 }}>
              
              <View style={{ width: 40, height: 5, backgroundColor: isDark ? '#2A2D3A' : '#EAECEF', borderRadius: 3, alignSelf: 'center', marginBottom: 20 }} />
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Text style={{ fontSize: 24, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', letterSpacing: -0.5 }}>Saved Spots</Text>
                <TouchableOpacity onPress={() => setSavedPlacesModalVisible(false)} style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', padding: 6, borderRadius: 20 }}>
                  <Ionicons name="close" size={20} color={isDark ? '#A0A5B5' : '#5B6275'} />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={{ maxHeight: 400 }} showsVerticalScrollIndicator={false}>
                {user.savedPlaces.length === 0 ? (
                  <Text style={{ color: '#A0A5B5', textAlign: 'center', marginTop: 20 }}>No saved spots yet.</Text>
                ) : (
                  user.savedPlaces.map((placeId) => {
                    const place = places.find(p => p.id === placeId);
                    if (!place) return null;
                    return (
                      <TouchableOpacity 
                        key={place.id}
                        style={{
                          flexDirection: 'row',
                          paddingVertical: 12,
                          borderBottomWidth: 1,
                          borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                          alignItems: 'center'
                        }}
                        onPress={() => {
                          setSavedPlacesModalVisible(false);
                          onSelectPlace(place.id);
                        }}
                      >
                        <Image source={{ uri: place.coverImage }} style={{ width: 60, height: 60, borderRadius: 12, marginRight: 16 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: isDark ? '#FFFFFF' : '#1A1D24', fontWeight: 'bold', fontSize: 16, marginBottom: 4 }}>{place.name}</Text>
                          <Text style={{ color: isDark ? '#A0A5B5' : '#4E5464', fontSize: 12 }} numberOfLines={1}>{place.address}</Text>
                        </View>
                        <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', padding: 8, borderRadius: 20 }}>
                          <Ionicons name="chevron-forward" size={16} color={isDark ? '#A0A5B5' : '#5B6275'} />
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Modal: Settings */}
      <Modal visible={settingsModalVisible} animationType="slide" transparent={false}>
        <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
          <View style={{ flex: 1, backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}>
            
            {/* Header */}
            <View style={{ 
              flexDirection: 'row', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              paddingHorizontal: 24, 
              paddingVertical: 18, 
              borderBottomWidth: 1, 
              borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(99, 102, 241, 0.1)' 
            }}>
              <Text style={{ fontSize: 24, fontWeight: '900', color: isDark ? '#FFFFFF' : '#1A1D24', letterSpacing: -0.5 }}>Settings</Text>
              <TouchableOpacity onPress={() => setSettingsModalVisible(false)} style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(99, 102, 241, 0.08)', padding: 8, borderRadius: 20 }}>
                <Ionicons name="close" size={20} color={isDark ? '#A0A5B5' : '#5B6275'} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 24, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
              
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: isDark ? '#8E9AA8' : '#5B6275', letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' }}>Preferences</Text>
              
              <View style={{ backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(99, 102, 241, 0.03)', borderWidth: 1, borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(99, 102, 241, 0.15)', borderRadius: 20, padding: 16, marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <View style={{ flex: 1, marginRight: 12 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#1A1D24' }}>App Theme</Text>
                    <Text style={{ fontSize: 12, color: isDark ? '#A0A5B5' : '#5B6275', marginTop: 2 }}>Select your visual theme preference</Text>
                  </View>
                  <Ionicons name="color-palette-outline" size={22} color={Colors.primary} />
                </View>

                <View style={{ flexDirection: 'row', gap: 12 }}>
                  {/* Light Theme Button */}
                  <TouchableOpacity 
                    onPress={() => {
                      triggerHaptic();
                      if (theme !== 'light') toggleTheme();
                    }}
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: theme === 'light' ? '#FFFFFF' : (isDark ? '#1E2229' : '#F8FAFC'),
                      borderColor: theme === 'light' ? Colors.primary : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.12)'),
                      borderWidth: 2,
                      borderRadius: 12,
                      paddingVertical: 12,
                      shadowColor: '#000',
                      shadowOpacity: theme === 'light' ? 0.08 : 0,
                      shadowRadius: 4,
                      shadowOffset: { width: 0, height: 2 },
                      elevation: theme === 'light' ? 2 : 0,
                    }}
                  >
                    <Ionicons 
                      name="sunny" 
                      size={18} 
                      color={theme === 'light' ? Colors.primary : (isDark ? '#64748B' : '#94A3B8')} 
                      style={{ marginRight: 8 }} 
                    />
                    <Text style={{ 
                      fontSize: 14, 
                      fontWeight: '700', 
                      color: theme === 'light' ? Colors.primary : (isDark ? '#8E9AA8' : '#64748B')
                    }}>Light</Text>
                  </TouchableOpacity>

                  {/* Dark Theme Button */}
                  <TouchableOpacity 
                    onPress={() => {
                      triggerHaptic();
                      if (theme !== 'dark') toggleTheme();
                    }}
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: theme === 'dark' ? '#000000' : (isDark ? '#1E2229' : '#F8FAFC'),
                      borderColor: theme === 'dark' ? Colors.primary : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.12)'),
                      borderWidth: 2,
                      borderRadius: 12,
                      paddingVertical: 12,
                      shadowColor: '#000',
                      shadowOpacity: theme === 'dark' ? 0.25 : 0,
                      shadowRadius: 4,
                      shadowOffset: { width: 0, height: 2 },
                      elevation: theme === 'dark' ? 2 : 0,
                    }}
                  >
                    <Ionicons 
                      name="moon" 
                      size={18} 
                      color={theme === 'dark' ? Colors.primary : (isDark ? '#64748B' : '#94A3B8')} 
                      style={{ marginRight: 8 }} 
                    />
                    <Text style={{ 
                      fontSize: 14, 
                      fontWeight: '700', 
                      color: theme === 'dark' ? Colors.primary : (isDark ? '#8E9AA8' : '#64748B')
                    }}>Dark</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={{ fontSize: 12, fontWeight: 'bold', color: isDark ? '#8E9AA8' : '#5B6275', letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase', marginTop: 10 }}>Account</Text>

              <View style={{ backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(99, 102, 241, 0.03)', borderWidth: 1, borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(99, 102, 241, 0.15)', borderRadius: 20, padding: 16 }}>
                {/* Edit Profile Row */}
                <TouchableOpacity 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(99, 102, 241, 0.1)',
                  }}
                  onPress={() => { 
                    triggerHaptic(); 
                    setSettingsModalVisible(false); 
                    setTempName(user.name);
                    setTempProfilePic(user.profilePicture);
                    setTempCoverPhoto(user.coverPhoto || '');
                    setTempBio(user.bio); 
                    setTempYoutube(user.socialLinks?.youtube || '');
                    setTempInstagram(user.socialLinks?.instagram || '');
                    setTempFacebook(user.socialLinks?.facebook || '');
                    setTempEmail(user.socialLinks?.email || '');
                    setEditProfileModalVisible(true); 
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="create-outline" size={20} color={isDark ? '#FFFFFF' : '#1A1D24'} style={{ marginRight: 12 }} />
                    <Text style={{ fontSize: 16, fontWeight: '600', color: isDark ? '#FFFFFF' : '#1A1D24' }}>Edit Profile</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={isDark ? '#A0A5B5' : '#5B6275'} />
                </TouchableOpacity>

                {/* Logout Row */}
                <TouchableOpacity 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    paddingVertical: 12,
                  }}
                  onPress={() => { 
                    triggerHaptic(); 
                    setSettingsModalVisible(false); 
                    logout(); 
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="log-out-outline" size={20} color={Colors.danger} style={{ marginRight: 12 }} />
                    <Text style={{ fontSize: 16, fontWeight: '600', color: Colors.danger }}>Logout</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>

            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>

      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 0,
    paddingHorizontal: 0,
    paddingBottom: 120,
  },
  coverBannerContainer: {
    height: 160,
    position: 'relative',
    marginBottom: 55, // space for avatar overlapping
  },
  coverBanner: {
    height: '100%',
    width: '100%',
  },
  avatarRedesign: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    borderColor: '#08090C',
    position: 'absolute',
    bottom: -45,
    left: 20,
  },
  profileBody: {
    paddingHorizontal: 16,
  },
  profileDetailsContainer: {
    marginBottom: 20,
  },
  profileHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 2,
  },
  profileUsername: {
    color: '#5B6275',
    fontSize: 14,
    marginBottom: 10,
  },
  socialLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 4,
  },
  socialIcon: {
    opacity: 0.9,
  },
  tierBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tierGradientBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginRight: 10,
  },
  levelBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 10,
  },
  followersText: {
    fontSize: 12,
  },
  bio: {
    fontSize: 14,
    lineHeight: 20,
  },
  profileActionsColumn: {
    flexDirection: 'column',
    marginTop: 16,
    marginBottom: 4,
  },
  actionBtnWide: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  actionBtnTextPrimary: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  statsGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCell: {
    flex: 0.31,
    padding: 12,
    alignItems: 'center',
    borderRadius: 16,
  },
  statLabel: {
    color: '#5B6275',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  xpCard: {
    padding: 16,
    marginBottom: 20,
    borderRadius: 16,
  },
  xpTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpLabel: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  xpVal: {
    color: '#FFB800',
    fontWeight: 'bold',
    fontSize: 12,
  },
  xpBarBackground: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
    marginBottom: 6,
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  xpSub: {
    color: '#5B6275',
    fontSize: 10,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    marginBottom: 16,
  },
  tabBtn: {
    flex: 0.5,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabBtnActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  tabBtnTextActive: {
    color: Colors.primary,
  },
  collectionsSection: {
    width: '100%',
  },
  addCollectionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    marginBottom: 16,
  },
  addCollectionText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 6,
  },
  collectionCard: {
    overflow: 'hidden',
    marginBottom: 20,
    borderRadius: 20,
  },
  collectionCover: {
    height: 130,
  },
  collectionOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  colHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  colTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    flex: 1,
    marginRight: 12,
  },
  colCountBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.85)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  colCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  colDetailsRow: {
    padding: 16,
  },
  colDesc: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  colPlacesScroll: {
    flexDirection: 'row',
  },
  miniPlaceChip: {
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.15)',
  },
  miniPlaceName: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  leaderboardCard: {
    padding: 20,
    borderRadius: 20,
  },
  leadTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  leadHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    paddingBottom: 8,
    marginBottom: 8,
  },
  colHeaderRank: {
    color: '#5B6275',
    fontSize: 11,
    fontWeight: 'bold',
    width: 40,
  },
  colHeaderUser: {
    color: '#5B6275',
    fontSize: 11,
    fontWeight: 'bold',
    flex: 1,
  },
  colHeaderXP: {
    color: '#5B6275',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'right',
    width: 60,
  },
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  leadRowSelf: {
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    borderRadius: 8,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  leadRankText: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  leadUserCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E2229',
    marginRight: 10,
  },
  leadName: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  leadBadgeTextMini: {
    color: Colors.success,
    fontSize: 10,
  },
  leadPoints: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    width: 60,
    textAlign: 'right',
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalInput: {
    backgroundColor: '#08090C',
    color: '#FFFFFF',
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  selectPlacesTitle: {
    color: '#A0A5B5',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  selectPlacesList: {
    maxHeight: 180,
    marginBottom: 16,
  },
  selectPlaceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  selectPlaceRowActive: {
    borderBottomColor: Colors.primary,
  },
  createBtn: {
    height: 48,
    borderRadius: 12,
    overflow: 'hidden',
  },
  createBtnGradient: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    borderRadius: 12,
  },
  createBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  imagePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  previewAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  previewCover: {
    width: 80,
    height: 45,
    borderRadius: 8,
    marginRight: 16,
  },
  imagePickerActions: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  imgActionBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imgActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  socialInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  socialInputIcon: {
    width: 30,
    marginRight: 8,
    textAlign: 'center',
  },
  editProfileOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  editProfileContainer: {
    height: '92%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  editProfileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  editHeaderBtn: {
    padding: 8,
  },
  editHeaderCancel: {
    fontSize: 16,
  },
  editHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  editHeaderSave: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  editVisualsSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  editCoverContainer: {
    width: '100%',
    height: 140,
    position: 'relative',
  },
  editCoverImg: {
    width: '100%',
    height: '100%',
  },
  editImageOverlayRow: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  editImgCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editImgCircleBtnSmall: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editAvatarWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginTop: -50,
    borderWidth: 4,
    position: 'relative',
  },
  editAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  editAvatarActionRow: {
    position: 'absolute',
    bottom: -5,
    right: -15,
    flexDirection: 'row',
    gap: 6,
  },
  editFormSection: {
    paddingHorizontal: 16,
  },
  editSectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  editInputGroup: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  editInputLabel: {
    fontSize: 11,
    color: '#5B6275',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  editTextInput: {
    fontSize: 16,
  },
  editSocialGroup: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  editSocialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  editSocialIcon: {
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  editSocialInput: {
    flex: 1,
    fontSize: 15,
  },
  editDivider: {
    height: 1,
    marginLeft: 52, // align with input start
  },
});
export default ProfileScreen;
