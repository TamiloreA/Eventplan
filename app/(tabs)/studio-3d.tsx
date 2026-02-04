import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useRef, Suspense } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  PanResponder,
  Animated,
  Image,
} from 'react-native';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Box, Plane } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Save, Share2, RotateCcw, Maximize2, Grid3X3, Box as BoxIcon, Circle, Square, Trash2, ChevronUp } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

// 3D Venue Shell Component
const VenueShell = () => {
  return (
    <group>
      {/* Floor */}
      <Plane 
        args={[20, 20]} 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0, 0]}
      >
        <meshStandardMaterial color="#F5F5F4" />
      </Plane>
      
      {/* Grid Pattern on Floor */}
      <gridHelper args={[20, 20, '#D1D5DB', '#E7E5E4']} position={[0, 0.01, 0]} />
      
      {/* Back Wall */}
      <Plane 
        args={[20, 8]} 
        position={[0, 4, -10]}
      >
        <meshStandardMaterial color="#FAFAF9" />
      </Plane>
      
      {/* Left Wall */}
      <Plane 
        args={[20, 8]} 
        rotation={[0, Math.PI / 2, 0]}
        position={[-10, 4, 0]}
      >
        <meshStandardMaterial color="#FAFAF9" />
      </Plane>
      
      {/* Right Wall */}
      <Plane 
        args={[20, 8]} 
        rotation={[0, -Math.PI / 2, 0]}
        position={[10, 4, 0]}
      >
        <meshStandardMaterial color="#FAFAF9" />
      </Plane>
    </group>
  );
};

// 3D Furniture Item
const FurnitureItem = ({ 
  position, 
  type, 
  color = '#FFFFFF',
  selected = false,
  onClick 
}: { 
  position: [number, number, number]; 
  type: string; 
  color?: string;
  selected?: boolean;
  onClick?: () => void;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Floating animation for selected items
  useFrame((state) => {
    if (meshRef.current && selected) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  const renderShape = () => {
    switch (type) {
      case 'round-table':
        return (
          <group position={position}>
            {/* Table top */}
            <cylinderGeometry args={[1.5, 1.5, 0.1, 32]} />
            <meshStandardMaterial color={color} />
            {/* Table legs */}
            <cylinderGeometry args={[0.1, 0.1, 1.5, 8]} />
            <meshStandardMaterial color="#78716C" />
          </group>
        );
      case 'rect-table':
        return (
          <Box 
            args={[4, 1.5, 2]} 
            position={position}
          >
            <meshStandardMaterial color={color} />
          </Box>
        );
      case 'chair':
        return (
          <group position={position}>
            {/* Seat */}
            <Box args={[0.6, 0.1, 0.6]} position={[0, 0.5, 0]}>
              <meshStandardMaterial color={color} />
            </Box>
            {/* Back */}
            <Box args={[0.6, 0.8, 0.1]} position={[0, 0.9, -0.25]}>
              <meshStandardMaterial color={color} />
            </Box>
            {/* Legs */}
            <Box args={[0.05, 0.5, 0.05]} position={[-0.25, 0.25, -0.25]}>
              <meshStandardMaterial color="#57534E" />
            </Box>
          </group>
        );
      case 'stage':
        return (
          <Box 
            args={[8, 1, 4]} 
            position={position}
          >
            <meshStandardMaterial color="#1C1917" />
          </Box>
        );
      default:
        return (
          <Box args={[1, 1, 1]} position={position}>
            <meshStandardMaterial color={color} />
          </Box>
        );
    }
  };

  return (
    <mesh 
      ref={meshRef} 
      onClick={onClick}
      position={position}
    >
      {renderShape()}
      {/* Selection highlight */}
      {selected && (
        <Box args={[2.5, 2.5, 2.5]} position={[0, 1, 0]}>
          <meshBasicMaterial color="#7C3AED" wireframe transparent opacity={0.3} />
        </Box>
      )}
    </mesh>
  );
};

// Asset Library Item
const AssetItem = ({ 
  icon: Icon, 
  label, 
  onPress, 
  selected 
}: { 
  icon: any; 
  label: string; 
  onPress: () => void; 
  selected: boolean;
}) => (
  <TouchableOpacity 
    style={[styles.assetItem, selected && styles.assetItemSelected]}
    onPress={onPress}
  >
    <View style={[styles.assetIcon, selected && styles.assetIconSelected]}>
      <Icon size={24} color={selected ? '#FFFFFF' : '#1C1917'} />
    </View>
    <Text style={[styles.assetLabel, selected && styles.assetLabelSelected]}>
      {label}
    </Text>
  </TouchableOpacity>
);

// Scene with placed items
const Scene = ({ 
  items, 
  selectedId, 
  onItemClick 
}: { 
  items: Array<{id: string; type: string; position: [number, number, number]; color: string}>;
  selectedId: string | null;
  onItemClick: (id: string) => void;
}) => {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, 10, -10]} intensity={0.5} />
      
      {/* Venue Shell */}
      <VenueShell />
      
      {/* Placed Items */}
      {items.map((item) => (
        <FurnitureItem
          key={item.id}
          position={item.position}
          type={item.type}
          color={item.color}
          selected={selectedId === item.id}
          onClick={() => onItemClick(item.id)}
        />
      ))}
      
      {/* Orbit Controls */}
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2 - 0.1}
      />
    </>
  );
};

export default function Studio3DScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  
  // State
  const [items, setItems] = useState<Array<{
    id: string;
    type: string;
    position: [number, number, number];
    color: string;
  }>>([]);
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(true);
  
  // Assets library
  const assets = [
    { id: 'round-table', icon: Circle, label: 'Round Table', color: '#F5F5F4' },
    { id: 'rect-table', icon: Square, label: 'Rect Table', color: '#F5F5F4' },
    { id: 'chair', icon: BoxIcon, label: 'Chair', color: '#7C3AED' },
    { id: 'stage', icon: Grid3X3, label: 'Stage', color: '#1C1917' },
  ];
  
  // Add item to scene
  const addItem = (type: string, color: string) => {
    const id = Date.now().toString();
    const newItem = {
      id,
      type,
      position: [0, 0.75, 0] as [number, number, number],
      color,
    };
    setItems([...items, newItem]);
    setSelectedItemId(id);
    setSelectedAsset(null);
  };
  
  // Delete selected item
  const deleteSelected = () => {
    if (selectedItemId) {
      setItems(items.filter(item => item.id !== selectedItemId));
      setSelectedItemId(null);
    }
  };
  
  // Clear all items
  const clearAll = () => {
    setItems([]);
    setSelectedItemId(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#1C1917" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>3D Studio</Text>
            <Text style={styles.headerSubtitle}>Grand Plaza Hotel</Text>
          </View>
        </View>
        
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={clearAll}>
            <RotateCcw size={20} color="#78716C" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={deleteSelected}>
            <Trash2 size={20} color={selectedItemId ? '#EF4444' : '#D1D5DB'} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconBtn, styles.saveBtn]}>
            <Save size={20} color="#1C1917" />
          </TouchableOpacity>
        </View>
      </View>

      {/* 3D Canvas */}
      <View style={styles.canvasContainer}>
        <Canvas 
          camera={{ position: [10, 10, 10], fov: 50 }}
          style={styles.canvas}
        >
          <Suspense fallback={null}>
            <Scene 
              items={items}
              selectedId={selectedItemId}
              onItemClick={setSelectedItemId}
            />
          </Suspense>
        </Canvas>
        
        {/* Canvas Overlay Controls */}
        <View style={styles.canvasOverlay}>
          <TouchableOpacity 
            style={styles.viewToggle}
            onPress={() => setShowLibrary(!showLibrary)}
          >
            <Maximize2 size={20} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.zoomControls}>
            <Text style={styles.controlHint}>Pinch to zoom</Text>
            <Text style={styles.controlHint}>Drag to rotate</Text>
          </View>
        </View>
      </View>

      {/* Asset Library Drawer */}
      {showLibrary && (
        <View style={[styles.libraryContainer, { paddingBottom: insets.bottom }] }>
          <View style={styles.libraryHandle}>
            <ChevronUp size={24} color="#9CA3AF" />
          </View>
          
          <View style={styles.libraryHeader}>
            <Text style={styles.libraryTitle}>Asset Library</Text>
            <Text style={styles.librarySubtitle}>Tap to add to scene</Text>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.assetsScroll}
          >
            {assets.map((asset) => (
              <AssetItem
                key={asset.id}
                icon={asset.icon}
                label={asset.label}
                selected={selectedAsset === asset.id}
                onPress={() => {
                  if (selectedAsset === asset.id) {
                    addItem(asset.id, asset.color);
                  } else {
                    setSelectedAsset(asset.id);
                  }
                }}
              />
            ))}
          </ScrollView>
          
          {selectedAsset && (
            <View style={styles.hintContainer}>
              <Text style={styles.hintText}>
                Tap again to place in center, then drag to position
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Bottom Info Bar */}
      <View style={styles.infoBar}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Items</Text>
          <Text style={styles.infoValue}>{items.length}</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Capacity</Text>
          <Text style={styles.infoValue}>{items.filter(i => i.type === 'chair').length * 10}</Text>
        </View>
        <View style={styles.infoDivider} />
        <TouchableOpacity style={styles.shareBtn}>
          <Share2 size={18} color="#1C1917" />
          <Text style={styles.shareText}>Share View</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E5E4',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F4',
  },
  saveBtn: {
    backgroundColor: '#E0E7FF',
  },
  canvasContainer: {
    flex: 1,
    position: 'relative',
  },
  canvas: {
    flex: 1,
    backgroundColor: '#000000',
  },
  canvasOverlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  viewToggle: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'auto',
  },
  zoomControls: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    gap: 4,
  },
  controlHint: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.6)',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    overflow: 'hidden',
  },
  libraryContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  libraryHandle: {
    alignItems: 'center',
    marginBottom: 8,
  },
  libraryHeader: {
    marginBottom: 16,
  },
  libraryTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
  },
  librarySubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#9CA3AF',
    marginTop: 2,
  },
  assetsScroll: {
    gap: 12,
    paddingBottom: 16,
  },
  assetItem: {
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#F5F5F4',
    width: 90,
  },
  assetItemSelected: {
    backgroundColor: '#EDE9FE',
    borderWidth: 2,
    borderColor: '#7C3AED',
  },
  assetIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  assetIconSelected: {
    backgroundColor: '#7C3AED',
  },
  assetLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: '#1C1917',
  },
  assetLabelSelected: {
    color: '#7C3AED',
  },
  hintContainer: {
    backgroundColor: '#EDE9FE',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  hintText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#7C3AED',
    textAlign: 'center',
  },
  infoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    marginTop: 2,
  },
  infoDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E7E5E4',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F5F5F4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
  },
  shareText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
});
