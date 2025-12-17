import { View, Text, useWindowDimensions, TouchableOpacity, Platform, Alert, Image, StyleSheet } from 'react-native'
import React, { useState, useRef, useEffect } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';

const HomeComponent = () => {
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [savedImages, setSavedImages] = useState<string[]>([]);
  const [album, setAlbum] = useState<MediaLibrary.Album | null>(null);
  const cameraRef = useRef<CameraView>(null);
  
  // Responsive sizing
  const isSmallDevice = width < 375
  const titleSize = isSmallDevice ? 'text-xl' : 'text-2xl'
  const cardHeight = Math.min(height * 0.5, 500)
  const cardWidth = width * 0.9

  const ALBUM_NAME = '3D Image Generator';

  useEffect(() => {
    loadSavedImages();
  }, []);

  // Ensure images directory exists
  const getImagesDirectory = async () => {
    const imagesDir = `${FileSystem.documentDirectory}images/`;
    const dirInfo = await FileSystem.getInfoAsync(imagesDir);
    
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(imagesDir, { intermediates: true });
      console.log('Created images directory:', imagesDir);
    }
    
    return imagesDir;
  };

  // Get or create album in Photos
  const getOrCreateAlbum = async () => {
    try {
      const albums = await MediaLibrary.getAlbumsAsync();
      const existingAlbum = albums.find(a => a.title === ALBUM_NAME);
      
      if (existingAlbum) {
        setAlbum(existingAlbum);
        return existingAlbum;
      }
      
      return null;
    } catch (error) {
      console.log('Error getting album:', error);
      return null;
    }
  };

  // Load saved images
  const loadSavedImages = async () => {
    try {
      const imagesDir = await getImagesDirectory();
      const files = await FileSystem.readDirectoryAsync(imagesDir);
      const imagePaths = files.map(file => `${imagesDir}${file}`);
      setSavedImages(imagePaths);
      console.log(`Loaded ${imagePaths.length} saved images from app storage`);
    } catch (error) {
      console.log('No saved images yet or error loading:', error);
    }
  };

  const handleTakeShot = async () => {
    if (!permission) {
      return;
    }

    if (!permission.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert('Permission Required', 'Camera permission is required to take photos');
        return;
      }
    }

    setShowCamera(true);
    setPreviewPhoto(null);
  };

  const handleCloseCamera = () => {
    setShowCamera(false);
    setPreviewPhoto(null);
  };

  // Save to Photos app album
  const saveToPhotosAlbum = async (uri: string) => {
    try {
      if (!mediaPermission?.granted) {
        const { granted } = await requestMediaPermission();
        if (!granted) {
          console.log('Media library permission denied');
          return false;
        }
      }
      
      // Save to camera roll first
      const asset = await MediaLibrary.createAssetAsync(uri);
      console.log('Photo saved to camera roll');
      
      // Get or create album
      let albumInstance = await getOrCreateAlbum();
      
      if (!albumInstance) {
        // Create album with the first photo
        albumInstance = await MediaLibrary.createAlbumAsync(ALBUM_NAME, asset, false);
        setAlbum(albumInstance);
        console.log('Created new album:', ALBUM_NAME);
      } else {
        // Add photo to existing album
        await MediaLibrary.addAssetsToAlbumAsync([asset], albumInstance, false);
        console.log('Added photo to existing album');
      }
      
      return true;
    } catch (error) {
      console.log('Error saving to album:', error);
      return false;
    }
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        
        if (photo?.uri) {
          console.log('Photo captured:', photo.uri);
          setPreviewPhoto(photo.uri);
        }
      } catch (error) {
        console.error('Error details:', error);
        Alert.alert('Error', `Failed to take picture: ${error}`);
      }
    }
  };

  const handleConfirm = async () => {
    if (!previewPhoto) return;

    try {
      // Get images directory
      const imagesDir = await getImagesDirectory();
      
      // Generate unique filename with timestamp
      const timestamp = new Date().getTime();
      const filename = `photo_${timestamp}.jpg`;
      const newPath = `${imagesDir}${filename}`;
      
      // Copy the photo to app's images folder
      await FileSystem.copyAsync({
        from: previewPhoto,
        to: newPath
      });
      
      console.log('Photo saved to app storage:', newPath);
      
      // Also save to Photos app album
      const savedToPhotos = await saveToPhotosAlbum(previewPhoto);
      
      // Update state
      setCapturedPhoto(newPath);
      setSavedImages(prev => [...prev, newPath]);
      setShowCamera(false);
      setPreviewPhoto(null);
      
      Alert.alert(
        'Success', 
        `Photo saved!\n\n✓ App storage: ${filename}\n${savedToPhotos ? `✓ Photos album: "${ALBUM_NAME}"` : '✗ Photos album: Permission denied'}\n\nTotal photos: ${savedImages.length + 1}`
      );

      // Reload saved images
      await loadSavedImages();
    } catch (error) {
      console.error('Error saving photo:', error);
      Alert.alert('Error', `Failed to save picture: ${error}`);
    }
  };

  const handleCancel = () => {
    setPreviewPhoto(null);
  };

  if (showCamera) {
    return (
      <View className="flex-1 bg-black">
        {previewPhoto ? (
          // Preview mode
          <Image 
            source={{ uri: previewPhoto }}
            style={{ flex: 1 }}
            resizeMode="contain"
          />
        ) : (
          // Camera mode
          <CameraView 
            ref={cameraRef}
            style={{ flex: 1 }}
            facing={facing}
          />
        )}
        
        <View 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: 'space-between',
          }}
          pointerEvents="box-none"
        >
          <View 
            className="px-6 flex-row justify-between items-center" 
            style={{ paddingTop: insets.top + 20 }}
          >
            <TouchableOpacity 
              onPress={handleCloseCamera}
              className="bg-black/50 rounded-full px-4 py-2"
            >
              <Text className="text-white font-semibold">✕ Close</Text>
            </TouchableOpacity>
          </View>

          <View 
            className="px-6 items-center" 
            style={{ 
              paddingBottom: Platform.OS === 'ios' ? insets.bottom + 20 : 30 
            }}
          >
            {previewPhoto ? (
              // Show Confirm and Cancel buttons
              <View className="flex-row gap-4 w-full justify-center">
                <TouchableOpacity 
                  onPress={handleCancel}
                  className="bg-red-500/90 rounded-2xl px-8 py-4 flex-1 max-w-[160px]"
                  activeOpacity={0.8}
                  style={{
                    shadowColor: '#ef4444',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 8,
                  }}
                >
                  <Text className="text-white text-center font-bold text-lg">
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={handleConfirm}
                  className="bg-green-500/90 rounded-2xl px-8 py-4 flex-1 max-w-[160px]"
                  activeOpacity={0.8}
                  style={{
                    shadowColor: '#22c55e',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 8,
                  }}
                >
                  <Text className="text-white text-center font-bold text-lg">
                    Confirm
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              // Show camera controls
              <>
                <TouchableOpacity 
                  onPress={takePicture}
                  className="bg-white rounded-full mb-4"
                  style={{
                    width: 80,
                    height: 80,
                    justifyContent: 'center',
                    alignItems: 'center',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 8,
                  }}
                  activeOpacity={0.8}
                >
                  <View 
                    className="bg-white border-4 border-gray-300 rounded-full"
                    style={{ width: 70, height: 70 }}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setFacing(current => (current === 'back' ? 'front' : 'back'))}
                  className="bg-black/50 rounded-full px-6 py-3"
                >
                  <Text className="text-white font-semibold">🔄 Flip Camera</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <LinearGradient
        colors={['#0a0f1e', '#1a1f35', '#0a0f1e']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <View
          className="px-6 pb-6"
          style={{ paddingTop: insets.top + 20 }}
        >
          <Text className={`text-white ${titleSize} font-bold`}>
            3D Image Generator
          </Text>
          <View className="h-1 w-16 bg-blue-500 rounded-full mt-2" />
        </View>

        <View className="flex-1 justify-center items-center px-4">
          <View
            className="rounded-3xl overflow-hidden"
            style={{
              width: cardWidth,
              height: cardHeight,
            }}
          >
            <LinearGradient
              colors={['#1e2742', '#141a2e']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 32,
                borderWidth: 1,
                borderColor: 'rgba(148, 163, 184, 0.1)',
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  top: -40,
                  right: -40,
                  width: 128,
                  height: 128,
                  backgroundColor: 'rgba(59, 130, 246, 0.08)',
                  borderRadius: 64,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: -50,
                  left: -30,
                  width: 160,
                  height: 160,
                  backgroundColor: 'rgba(168, 85, 247, 0.06)',
                  borderRadius: 80,
                }}
              />

              <View className="items-center" style={{ zIndex: 10 }}>
                <View
                  className="mb-6 items-center justify-center"
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    overflow: 'hidden',
                  }}
                >
                  {capturedPhoto ? (
                    <Image 
                      source={{ uri: capturedPhoto }} 
                      style={{ width: 80, height: 80 }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text className="text-4xl">✨</Text>
                  )}
                </View>

                <Text className="text-white text-3xl font-bold text-center mb-3">
                  {capturedPhoto ? 'Photo Captured!' : 'Welcome'}
                </Text>

                <Text
                  className="text-slate-400 text-center"
                  style={{
                    fontSize: 15,
                    lineHeight: 24,
                    maxWidth: 280,
                  }}
                >
                  {capturedPhoto 
                    ? `Ready to transform your image into 3D${savedImages.length > 0 ? `\n(${savedImages.length} photos saved)` : ''}`
                    : 'Transform your 2D images into stunning 3D forms with AI-powered generation technology'
                  }
                </Text>
              </View>
            </LinearGradient>
          </View>
        </View>

        <View
          className="px-6"
          style={{
            paddingBottom: Platform.OS === 'ios' ? insets.bottom + 20 : 30
          }}
        >
          <TouchableOpacity
            onPress={handleTakeShot}
            className="overflow-hidden rounded-2xl"
            activeOpacity={0.85}
            style={{
              shadowColor: '#3b82f6',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <LinearGradient
              colors={['#3b82f6', '#2563eb', '#1d4ed8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingVertical: 16,
                paddingHorizontal: 32,
              }}
            >
              <Text className="text-white text-center font-bold text-lg">
                Take a Shot →
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  )
}

export default HomeComponent

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 64,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    width: '100%',
    paddingHorizontal: 64,
  },
  button: {
    flex: 1,
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
});