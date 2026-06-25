import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

export const UploadSpotScreen: React.FC = () => {
  const { submitPlace, places, theme, triggerHaptic, user } = useApp();
  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [category, setCategory] = useState<any>('Hidden Gems');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [timings, setTimings] = useState('09:00 AM - 09:00 PM');
  const [contact, setContact] = useState('');
  const [website, setWebsite] = useState('');
  const [location, setLocation] = useState({ latitude: 17.3850, longitude: 78.4867 }); // Default: Hyderabad center

  const mapRef = useRef<MapView>(null);

  const handleUseCurrentLocation = async () => {
    triggerHaptic();
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Please enable location services to use this feature.');
      return;
    }
    const loc = await Location.getCurrentPositionAsync({});
    const newCoords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
    setLocation(newCoords);
    mapRef.current?.animateToRegion({
      ...newCoords,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01
    }, 1000);
  };

  // Mock image upload selection
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);

  // AI Validation States
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<'idle' | 'success' | 'duplicate' | 'spam'>('idle');

  const categories = [
    'Food', 'Cafes', 'Parks', 'Viewpoints', 'Gaming', 
    'Malls', 'Theaters', 'Shopping', 'Street Food', 
    'Photography Spots', 'Hidden Gems'
  ];

  const pickImage = async (useCamera: boolean) => {
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Sorry, we need camera permissions to make this work!');
        return;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Sorry, we need gallery permissions to make this work!');
        return;
      }
    }

    let result = useCamera 
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setUploadedPhotos(prev => [...prev, result.assets[0].uri]);
    }
  };

  const handleUploadPrompt = () => {
    triggerHaptic();
    Alert.alert(
      "Upload Photo",
      "Choose a photo source",
      [
        { text: "Camera", onPress: () => pickImage(true) },
        { text: "Gallery", onPress: () => pickImage(false) },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const handleAIScanAndSubmit = () => {
    if (!name || !description || !address) {
      Alert.alert('Missing Fields', 'Please fill in name, description, and address.');
      return;
    }
    if (uploadedPhotos.length === 0) {
      Alert.alert('Missing Photos', 'Please upload at least one cover image.');
      return;
    }
    triggerHaptic();
    setScanning(true);
    setScanResult('idle');

    // Simulate AI parsing delay
    setTimeout(() => {
      // 1. Check for duplicates
      const isDuplicate = places.some(
        (p) => p.name.toLowerCase().trim() === name.toLowerCase().trim()
      );

      if (isDuplicate) {
        setScanResult('duplicate');
        setScanning(false);
        triggerHaptic();
        return;
      }

      // 2. Check for spam / promotional text / gibberish
      const spamWords = ['casino', 'buy now', 'cheap price', 'click here', 'discount', 'free money', 'crypto'];
      const hasSpam = spamWords.some(word => description.toLowerCase().includes(word)) || description.length < 10;

      if (hasSpam) {
        setScanResult('spam');
        setScanning(false);
        triggerHaptic();
        return;
      }

      // Success! Submit place in pending state
      setScanResult('success');
      setScanning(false);

      const coverImg = uploadedPhotos[0];

      submitPlace({
        name,
        category,
        description,
        address,
        coordinates: location,
        timings,
        entryFee: 'Free Entry',
        parkingAvailable: true,
        contactNumber: contact || 'N/A',
        website: website || 'N/A',
        coverImage: coverImg,
        images: uploadedPhotos,
        submittedBy: user?.username || 'current_user',
        familyFriendly: true
      });

      // Clear Form
      setTimeout(() => {
        setName('');
        setDescription('');
        setAddress('');
        setUploadedPhotos([]);
        setScanResult('idle');
      }, 3000);

    }, 2000);
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Upload New Spot</Text>
        <Text style={[styles.subtitle, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
          Share Hyderabad's secret treasures with the community.
        </Text>
      </View>

      <View style={styles.formContainer}>
        {/* Spot Name */}
        <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Spot Name</Text>
        <TextInput
          placeholder="e.g. Nimrah Cafe"
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : '#8A92A6'}
          value={name}
          onChangeText={setName}
          style={[styles.input, { 
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
            color: isDark ? '#FFFFFF' : '#1A1D24'
          }]}
        />

        {/* Contact Number */}
        <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Mobile Number</Text>
        <TextInput
          placeholder="Contact number of the place..."
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : '#8A92A6'}
          value={contact}
          onChangeText={setContact}
          keyboardType="phone-pad"
          style={[styles.input, { 
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
            color: isDark ? '#FFFFFF' : '#1A1D24'
          }]}
        />

        {/* Category Picker */}
        <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catPicker}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catChip, category === cat && styles.catChipActive, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }]}
              onPress={() => { triggerHaptic(); setCategory(cat); }}
            >
              <Text style={[styles.catChipText, category === cat && styles.catChipTextActive, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Description */}
        <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Description & Vibe</Text>
        <TextInput
          placeholder="What makes this spot special? Address any queues, timing issues, or best views..."
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : '#8A92A6'}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          style={[styles.textArea, { 
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
            color: isDark ? '#FFFFFF' : '#1A1D24'
          }]}
        />

        {/* Address */}
        <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Exact Address</Text>
        <TextInput
          placeholder="Street address, colony, landmark..."
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : '#8A92A6'}
          value={address}
          onChangeText={setAddress}
          style={[styles.input, { 
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
            color: isDark ? '#FFFFFF' : '#1A1D24'
          }]}
        />

        {/* Location Picker (Map) */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24', marginBottom: 0 }]}>Pin Location on Map</Text>
          <TouchableOpacity onPress={handleUseCurrentLocation} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(99, 102, 241, 0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 }}>
            <Ionicons name="navigate" size={14} color={Colors.primary} style={{ marginRight: 4 }} />
            <Text style={{ color: Colors.primary, fontSize: 11, fontWeight: 'bold' }}>Use Current</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            onPress={(e) => {
              triggerHaptic();
              setLocation(e.nativeEvent.coordinate);
            }}
          >
            <Marker coordinate={location} draggable onDragEnd={(e) => setLocation(e.nativeEvent.coordinate)} />
          </MapView>
          <Text style={[styles.mapHintText, { color: isDark ? '#A0A5B5' : '#5B6275' }]}>
            Tap on the map or drag the pin to set the exact location.
          </Text>
        </View>

        {/* Photo Uploader Widget */}
        <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Spot Photos</Text>
        <View style={styles.photoUploadRow}>
          <TouchableOpacity 
            style={[styles.uploadBox, { 
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(99, 102, 241, 0.15)'
            }]}
            onPress={handleUploadPrompt}
          >
            <Ionicons name="camera-outline" size={24} color={Colors.primary} />
            <Text style={[styles.uploadBoxText, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>Upload Photo</Text>
          </TouchableOpacity>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginLeft: 12 }}>
            {uploadedPhotos.map((uri, idx) => (
              <View key={idx} style={styles.previewImageWrapper}>
                <Image source={{ uri }} style={styles.previewImage} />
                <TouchableOpacity 
                  style={styles.removePhotoBtn}
                  onPress={() => { triggerHaptic(); setUploadedPhotos(prev => prev.filter((_, i) => i !== idx)); }}
                >
                  <Ionicons name="close-circle" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Timings */}
        <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Timings</Text>
        <TextInput
          placeholder="e.g. 05:00 AM - 10:00 PM"
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : '#8A92A6'}
          value={timings}
          onChangeText={setTimings}
          style={[styles.input, { 
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
            color: isDark ? '#FFFFFF' : '#1A1D24'
          }]}
        />


        {/* AI Scanner Result Feedback */}
        {scanning && (
          <View style={[styles.scannerOverlay, { backgroundColor: isDark ? '#1A1D24' : '#EAECEF' }]}>
            <View style={styles.spinner} />
            <Text style={[styles.scannerText, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>AI Content Validator Running...</Text>
          </View>
        )}

        {scanResult === 'duplicate' && (
          <View style={[styles.scanResultBox, { borderColor: '#FFB800', backgroundColor: 'rgba(255,184,0,0.1)' }]}>
            <Ionicons name="warning" size={20} color="#FFB800" style={{ marginRight: 8 }} />
            <Text style={{ color: '#FFB800', fontSize: 12, fontWeight: 'bold', flex: 1 }}>
              Duplicate Found! A spot with this exact name already exists.
            </Text>
          </View>
        )}

        {scanResult === 'spam' && (
          <View style={[styles.scanResultBox, { borderColor: Colors.danger, backgroundColor: 'rgba(239,68,68,0.1)' }]}>
            <Ionicons name="alert-circle" size={20} color={Colors.danger} style={{ marginRight: 8 }} />
            <Text style={{ color: Colors.danger, fontSize: 12, fontWeight: 'bold', flex: 1 }}>
              AI validation flagged this description as spam or overly short promotional content.
            </Text>
          </View>
        )}

        {scanResult === 'success' && (
          <View style={[styles.scanResultBox, { borderColor: Colors.success, backgroundColor: 'rgba(16,185,129,0.1)' }]}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} style={{ marginRight: 8 }} />
            <Text style={{ color: Colors.success, fontSize: 12, fontWeight: 'bold', flex: 1 }}>
              AI Check Passed! Spot submitted for Admin Approval.
            </Text>
          </View>
        )}

        {/* Submit Button */}
        {!scanning && (
          <TouchableOpacity 
            style={styles.submitBtn} 
            activeOpacity={0.8}
            onPress={handleAIScanAndSubmit}
          >
            <LinearGradient
              colors={Colors.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitBtnGradient}
            >
              <Ionicons name="sparkles" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.submitBtnText}>Verify & Upload Spot</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 130,
  },
  header: {
    marginBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  formContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  mapContainer: {
    marginBottom: 20,
  },
  map: {
    height: 180,
    width: '100%',
    borderRadius: 12,
  },
  mapHintText: {
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
  },
  textArea: {
    height: 110,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
    marginBottom: 20,
    fontSize: 14,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  catPicker: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  catChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
  },
  catChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  catChipTextActive: {
    color: '#FFFFFF',
  },
  photoUploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  uploadBox: {
    width: 96,
    height: 96,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  uploadBoxText: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 6,
    textAlign: 'center',
  },
  previewImageWrapper: {
    position: 'relative',
    marginRight: 10,
  },
  previewImage: {
    width: 96,
    height: 96,
    borderRadius: 16,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    elevation: 2,
  },
  scannerOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  spinner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderTopColor: 'transparent',
    marginRight: 10,
  },
  scannerText: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  scanResultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
  },
  submitBtn: {
    height: 54,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
    overflow: 'hidden',
    marginTop: 10,
  },
  submitBtnGradient: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    borderRadius: 16,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
export default UploadSpotScreen;
