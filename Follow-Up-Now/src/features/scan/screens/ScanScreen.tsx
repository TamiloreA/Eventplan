import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Dimensions, Platform, StatusBar, Alert } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, FlashMode, BarcodeScanningResult } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Zap, ZapOff, Image as ImageIcon, Camera } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { ScanResultDrawer } from '@/components/ui/modals/ScanResultDrawer';
import { parseVCard, ParsedContact } from '@/utils/vCardParser';
import { parseBusinessCardText } from '@/utils/businessCardParser';
import DocumentScanner from 'react-native-document-scanner-plugin';
import MlkitOcr from 'react-native-mlkit-ocr';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type ScanMode = 'qr' | 'card';

export default function ScanScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  
  const [permission, requestPermission] = useCameraPermissions();
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);
  const [scanMode, setScanMode] = useState<ScanMode>((params.mode as ScanMode) || 'qr');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [showResultDrawer, setShowResultDrawer] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [scannedContact, setScannedContact] = useState<{
    name: string;
    title: string;
    company: string;
    phone: string;
    email: string;
    website: string;
    linkedin: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  }>({
    name: '',
    title: '',
    company: '',
    phone: '',
    email: '',
    website: '',
    linkedin: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: '',
  });
  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    if (permission && !permission.granted && !permission.canAskAgain) {
      // Permission denied permanently
    } else if (permission && !permission.granted) {
      setShowPermissionDialog(true);
    }
  }, [permission]);

  const handleAllowCamera = async () => {
    setShowPermissionDialog(false);
    await requestPermission();
  };

  const handleCancelPermission = () => {
    setShowPermissionDialog(false);
    router.back();
  };

  const handleClose = () => {
    router.back();
  };

  const toggleFlash = () => {
    setTorchEnabled(current => !current);
  };

  const handleCapture = async () => {
    if (scanMode === 'card') {
      // Use document scanner for business cards
      await handleScanBusinessCard();
    } else if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      console.log('Photo captured:', photo);
      setShowResultDrawer(true);
    }
  };

  const handleScanBusinessCard = async () => {
    try {
      // Launch document scanner
      const { scannedImages } = await DocumentScanner.scanDocument({
        maxNumDocuments: 1,
        croppedImageQuality: 100,
      });

      if (scannedImages && scannedImages.length > 0) {
        const imageUri = scannedImages[0];
        console.log('Scanned document:', imageUri);

        // Run OCR on the scanned image
        const ocrResult = await MlkitOcr.detectFromUri(imageUri);
        const fullText = ocrResult.map(block => block.text).join('\n');
        console.log('OCR Result:', fullText);

        // Parse the OCR text into contact fields
        const parsedContact = parseBusinessCardText(fullText);
        
        setScannedContact({
          name: parsedContact.name || '',
          title: parsedContact.title || '',
          company: parsedContact.company || '',
          phone: parsedContact.phone || '',
          email: parsedContact.email || '',
          website: parsedContact.website || '',
          linkedin: parsedContact.linkedin || '',
          street: parsedContact.street || '',
          city: parsedContact.city || '',
          state: parsedContact.state || '',
          zip: parsedContact.zip || '',
          country: parsedContact.country || '',
        });
        setShowResultDrawer(true);
      }
    } catch (error) {
      console.error('Document scan error:', error);
      Alert.alert('Scan Error', 'Failed to scan the business card. Please try again.');
    }
  };

  const handleRetake = () => {
    setShowResultDrawer(false);
    setIsScanning(true);
  };

  const handleReviewContact = () => {
    setShowResultDrawer(false);
    
    router.push({
      pathname: '/contact-details',
      params: {
        name: scannedContact.name,
        title: scannedContact.title,
        company: scannedContact.company,
        phone: scannedContact.phone,
        email: scannedContact.email,
        website: scannedContact.website,
        linkedin: scannedContact.linkedin,
        street: scannedContact.street,
        city: scannedContact.city,
        state: scannedContact.state,
        zip: scannedContact.zip,
        country: scannedContact.country,
      }
    });
  };

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    // Only process in QR mode and if not already scanning
    if (scanMode !== 'qr' || !isScanning) return;

    const { data } = result;
    console.log('Scanned QR data:', data);

    // Parse the QR data
    const parsedContact = parseVCard(data);

    if (parsedContact) {
      setIsScanning(false);
      setScannedContact({
        name: parsedContact.name || 'Unknown',
        title: parsedContact.title || '',
        company: parsedContact.company || '',
        phone: parsedContact.phone || '',
        email: parsedContact.email || '',
        website: parsedContact.website || '',
        linkedin: parsedContact.linkedin || '',
        street: parsedContact.street || '',
        city: parsedContact.city || '',
        state: parsedContact.state || '',
        zip: parsedContact.zip || '',
        country: parsedContact.country || '',
      });
      setShowResultDrawer(true);
    } else {
      // Show alert for unrecognized QR code
      setIsScanning(false);
      Alert.alert(
        'Unrecognized QR Code',
        'This QR code does not contain contact information.',
        [
          { text: 'OK', onPress: () => setIsScanning(true) }
        ]
      );
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      console.log('Image picked:', result.assets[0]);
      // TODO: Process the picked image
    }
  };

  // Custom Permission Dialog
  const PermissionDialog = () => (
    <Modal visible={showPermissionDialog} transparent animationType="fade">
      <View style={styles.permissionOverlay}>
        <View style={styles.permissionDialog}>
          <View style={styles.permissionIconContainer}>
            <Camera size={24} color="#3B82F6" />
          </View>
          <View style={styles.permissionContent}>
            <Text style={styles.permissionTitle}>Allow camera access</Text>
            <Text style={styles.permissionDescription}>
              Allow Follow-up Now app to access your camera
            </Text>
          </View>
          <View style={styles.permissionButtons}>
            <TouchableOpacity 
              style={styles.cancelButton} 
              onPress={handleCancelPermission}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.allowButton} 
              onPress={handleAllowCamera}
            >
              <Text style={styles.allowButtonText}>Allow camera</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Mode Toggle Component with slow animation
  const toggleIndicatorPosition = useSharedValue(scanMode === 'qr' ? 0 : 1);

  useEffect(() => {
    toggleIndicatorPosition.value = withTiming(scanMode === 'qr' ? 0 : 1, { duration: 400 });
  }, [scanMode]);

  const animatedIndicatorStyle = useAnimatedStyle(() => {
    'worklet';
    const width = 90 + (toggleIndicatorPosition.value * 38); // 90 for QR, 130 for Card
    const translateX = toggleIndicatorPosition.value * 90; // Move by width of QR button
    return {
      transform: [{ translateX }],
      width,
    };
  });

  const ModeToggle = () => (
    <View style={styles.modeToggleContainer}>
      <View style={styles.modeToggle}>
        <Animated.View style={[styles.modeIndicator, animatedIndicatorStyle]} />
        <TouchableOpacity
          style={styles.modeButton}
          onPress={() => setScanMode('qr')}
        >
          <Text style={[styles.modeButtonText, scanMode === 'qr' && styles.modeButtonTextActive]}>
            QR Code
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.modeButton}
          onPress={() => setScanMode('card')}
        >
          <Text style={[styles.modeButtonText, scanMode === 'card' && styles.modeButtonTextActive]}>
            Business Card
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Bottom Toolbar
  const BottomToolbar = () => (
    <View style={styles.bottomToolbar}>
      {/* Gallery Picker */}
      <TouchableOpacity style={styles.toolbarButton} onPress={handlePickImage}>
        <ImageIcon size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Capture Button */}
      <TouchableOpacity style={styles.captureButton} onPress={handleCapture}>
        <View style={styles.captureButtonInner} />
      </TouchableOpacity>

      {/* Flash Toggle */}
      <TouchableOpacity style={styles.toolbarButton} onPress={toggleFlash}>
        {!torchEnabled ? (
          <ZapOff size={24} color="#FFFFFF" />
        ) : (
          <Zap size={24} color="#FFD710" />
        )}
      </TouchableOpacity>
    </View>
  );

  if (!permission) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PermissionDialog />

      {permission.granted ? (
        <>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="back"
            flash={flashMode}
            enableTorch={torchEnabled}
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            onBarcodeScanned={scanMode === 'qr' && isScanning ? handleBarcodeScanned : undefined}
          />
          
          {/* Overlays positioned absolutely over the camera */}
          {/* Close Button */}
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Mode Toggle */}
          <ModeToggle />

          {/* Bottom Toolbar */}
          <BottomToolbar />
        </>
      ) : (
        <View style={styles.noPermission}>
          <Text style={styles.noPermissionText}>Camera access is required</Text>
          <TouchableOpacity 
            style={styles.requestButton} 
            onPress={() => setShowPermissionDialog(true)}
          >
            <Text style={styles.requestButtonText}>Grant Access</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScanResultDrawer
        visible={showResultDrawer}
        onClose={() => setShowResultDrawer(false)}
        onRetake={handleRetake}
        onReviewContact={handleReviewContact}
        contactData={{
          ...scannedContact,
          title: scannedContact.title && scannedContact.company 
            ? `${scannedContact.title}, ${scannedContact.company}` 
            : (scannedContact.title || scannedContact.company)
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(75, 85, 99, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeToggleContainer: {
    position: 'absolute',
    bottom: 160,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(75, 85, 99, 0.6)',
    borderRadius: 24,
    padding: 4,
    position: 'relative',
  },
  modeIndicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 90,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  modeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  modeButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  modeButtonText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '500',
  },
  modeButtonTextActive: {
    color: '#FFFFFF',
  },
  bottomToolbar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 50 : 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  toolbarButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(75, 85, 99, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
  },
  noPermission: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  noPermissionText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 20,
  },
  requestButton: {
    backgroundColor: '#FFD710',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  requestButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
  },
  // Permission Dialog Styles
  permissionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 100 : 80,
  },
  permissionDialog: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: SCREEN_WIDTH - 48,
    flexDirection: 'column',
  },
  permissionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  permissionContent: {
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  permissionDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  permissionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  allowButton: {
    flex: 1,
    backgroundColor: '#FFD710',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  allowButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
});
