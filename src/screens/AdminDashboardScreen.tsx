import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Image, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';
import { Colors } from '../theme/colors';

interface AdminDashboardScreenProps {
  onBack: () => void;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({ onBack }) => {
  const { places, approvePlace, rejectPlace, theme, triggerHaptic } = useApp();
  const isDark = theme === 'dark';

  const pendingPlaces = places.filter(p => p.status === 'Pending Approval');
  const totalApproved = places.filter(p => p.status === 'Approved').length;

  const [rejectingPlaceId, setRejectingPlaceId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const handleConfirmReject = (placeId: string) => {
    triggerHaptic();
    rejectPlace(placeId);
    setRejectingPlaceId(null);
    setRejectReason('');
  };

  // Analytics Metrics
  const metrics = [
    { title: 'Total Users', value: '4.8k', change: '+12% this wk', icon: 'people', color: Colors.success },
    { title: 'Curated Spots', value: totalApproved, change: `+${pendingPlaces.length} pending`, icon: 'map', color: Colors.primary },
    { title: 'Daily Active', value: '840', change: '62% retention', icon: 'stats-chart', color: Colors.warning }
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => { triggerHaptic(); onBack(); }}>
          <Ionicons name="arrow-back" size={24} color={isDark ? '#FFFFFF' : '#1A1D24'} />
        </TouchableOpacity>
        <View style={{ marginTop: 16 }}>
          <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Admin Dashboard</Text>
          <Text style={[styles.subtitle, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
            Verify places, view platform engagement, and manage content quality.
          </Text>
        </View>
      </View>

      {/* Analytics Cards */}
      <View style={styles.metricsRow}>
        {metrics.map((m, idx) => (
          <GlassCard key={idx} style={{ flex: 0.31 }}>
            <View style={[
              styles.metricCard,
              {
                backgroundColor: 'transparent',
                borderColor: 'transparent',
                borderWidth: 0,
                flex: 1,
                padding: 10,
              }
            ]}>
              <View style={styles.metricHeader}>
                <View style={[styles.iconBox, { backgroundColor: `${m.color}20` }]}>
                  <Ionicons name={m.icon as any} size={18} color={m.color} />
                </View>
                <Text style={styles.metricChange}>{m.change}</Text>
              </View>
              <Text style={[styles.metricValue, { color: isDark ? '#FFFFFF' : '#1A1D24', fontSize: 16 }]}>{m.value}</Text>
              <Text style={styles.metricTitle}>{m.title}</Text>
            </View>
          </GlassCard>
        ))}
      </View>

      {/* Pending Approvals Section */}
      <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>
        Pending Verification ({pendingPlaces.length})
      </Text>

      {pendingPlaces.map((place) => (
        <View key={place.id} style={[
          styles.pendingCard,
          {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
          }
        ]}>
          <View style={styles.pendingHeader}>
            <View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{place.category}</Text>
              </View>
              <Text style={[styles.placeName, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>{place.name}</Text>
            </View>
            <Text style={styles.submitterText}>By: @{place.submittedBy}</Text>
          </View>

          {place.coverImage ? (
            <Image source={{ uri: place.coverImage }} style={styles.placeImage} />
          ) : null}
          
          {place.images && place.images.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {place.images.map((img, i) => (
                <Image key={i} source={{ uri: img }} style={styles.smallImage} />
              ))}
            </ScrollView>
          )}

          <Text style={styles.placeDesc}>{place.description}</Text>
          <Text style={styles.placeAddress}>📍 {place.address}</Text>

          <View style={styles.detailsGrid}>
            <Text style={styles.detailItem}>🕒 {place.timings}</Text>
            <Text style={styles.detailItem}>💰 {place.entryFee}</Text>
            <Text style={styles.detailItem}>🚗 Parking: {place.parkingAvailable ? 'Yes' : 'No'}</Text>
            <Text style={styles.detailItem}>📞 {place.contactNumber}</Text>
            <Text style={styles.detailItem}>🌐 {place.website || 'N/A'}</Text>
            <Text style={styles.detailItem}>👨‍👩‍👧‍👦 Family Friendly: {place.familyFriendly ? 'Yes' : 'No'}</Text>
          </View>

          <View style={styles.coordsRow}>
            <Text style={styles.coordsText}>Lat: {place.coordinates.latitude}</Text>
            <Text style={styles.coordsText}>Lon: {place.coordinates.longitude}</Text>
          </View>

          {/* Action Row */}
          {rejectingPlaceId === place.id ? (
            <View>
              <TextInput 
                style={[styles.rejectInput, { borderColor: Colors.danger, color: isDark ? '#FFFFFF' : '#1A1D24' }]}
                placeholder="Reason for rejection..."
                placeholderTextColor="#A0A5B5"
                value={rejectReason}
                onChangeText={setRejectReason}
              />
              <View style={styles.actionRow}>
                <TouchableOpacity 
                  style={[styles.actionBtn, { backgroundColor: '#5B6275' }]}
                  onPress={() => { triggerHaptic(); setRejectingPlaceId(null); setRejectReason(''); }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.actionBtn, { backgroundColor: Colors.danger }]}
                  onPress={() => handleConfirmReject(place.id)}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Confirm Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.actionRow}>
              <TouchableOpacity 
                style={[styles.actionBtn, styles.rejectBtn]}
                onPress={() => { triggerHaptic(); setRejectingPlaceId(place.id); setRejectReason(''); }}
              >
                <Ionicons name="close-circle" size={18} color={Colors.danger} />
                <Text style={styles.rejectBtnText}>Reject Spam</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionBtn, styles.approveBtn]}
                onPress={() => { triggerHaptic(); approvePlace(place.id); }}
              >
                <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                <Text style={styles.approveBtnText}>Approve & Publish</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}

      {pendingPlaces.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="checkmark-done-circle-outline" size={64} color={Colors.success} />
          <Text style={[styles.emptyTitle, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Queue Fully Cleared</Text>
          <Text style={styles.emptySubtitle}>All submitted spots have been verified and published.</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(128,128,128,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  metricCard: {
    flex: 0.31,
    padding: 14,
    minHeight: 110,
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricChange: {
    fontSize: 9,
    color: Colors.success,
    fontWeight: 'bold',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  metricTitle: {
    color: '#5B6275',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  pendingCard: {
    padding: 18,
    marginBottom: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
  pendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  categoryBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    marginBottom: 4,
  },
  categoryBadgeText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 9,
  },
  placeName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitterText: {
    color: Colors.success,
    fontSize: 11,
    fontWeight: 'bold',
  },
  placeDesc: {
    color: '#A0A5B5',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  placeAddress: {
    color: '#5B6275',
    fontSize: 11,
    marginBottom: 8,
  },
  coordsRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  coordsText: {
    color: '#5B6275',
    fontSize: 10,
    marginRight: 12,
  },
  placeImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 10,
  },
  smallImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 8,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  detailItem: {
    width: '50%',
    color: '#A0A5B5',
    fontSize: 11,
    marginBottom: 6,
  },
  rejectInput: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flex: 0.48,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectBtn: {
    borderColor: Colors.danger,
    borderWidth: 1.5,
  },
  rejectBtnText: {
    color: Colors.danger,
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 4,
  },
  approveBtn: {
    backgroundColor: Colors.success,
  },
  approveBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 4,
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
export default AdminDashboardScreen;
