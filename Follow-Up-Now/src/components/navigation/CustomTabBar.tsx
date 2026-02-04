import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, LayoutChangeEvent } from 'react-native';
import { GlassView } from 'expo-glass-effect';
import { BlurView } from 'expo-blur';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Home } from 'iconsax-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScanDrawer } from '../ui/modals/ScanDrawer';
import { useRouter } from 'expo-router';
import Svg, { Path, G, Mask, Rect } from 'react-native-svg';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  Easing,
  interpolate,
  interpolateColor
} from 'react-native-reanimated';

// Icon components
const HomeIcon = ({ size, color }: { size: number; color: string }) => (
  <Home size={size} color={color} variant="Bold" />
);

// Contacts icon - user provided SVG
const ContactsIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M8.70871 1.93555C6.17353 1.93555 4.11249 3.99659 4.11249 6.53177C4.11249 9.01856 6.05742 11.0312 8.59259 11.1183C8.67 11.1086 8.74741 11.1086 8.80547 11.1183C8.82482 11.1183 8.8345 11.1183 8.85385 11.1183C8.86353 11.1183 8.86353 11.1183 8.87321 11.1183C11.3503 11.0312 13.2953 9.01856 13.3049 6.53177C13.3049 3.99659 11.2439 1.93555 8.70871 1.93555Z"
      fill={color}
    />
    <Path
      d="M13.6243 13.6916C10.9246 11.8919 6.52186 11.8919 3.80283 13.6916C2.57394 14.5141 1.89661 15.6269 1.89661 16.8171C1.89661 18.0072 2.57394 19.1103 3.79315 19.9231C5.14783 20.8327 6.92826 21.2875 8.70869 21.2875C10.4892 21.2875 12.2696 20.8327 13.6243 19.9231C14.8435 19.1007 15.5208 17.9976 15.5208 16.7977C15.5111 15.6075 14.8435 14.5044 13.6243 13.6916Z"
      fill={color}
    />
    <Path
      d="M19.3428 7.10245C19.4977 8.97964 18.1623 10.6246 16.3142 10.8472C16.3045 10.8472 16.3045 10.8472 16.2948 10.8472H16.2658C16.2077 10.8472 16.1497 10.8472 16.1013 10.8665C15.1627 10.9149 14.3015 10.6149 13.6532 10.0634C14.6499 9.17317 15.2208 7.83785 15.1046 6.38641C15.0369 5.60263 14.766 4.88659 14.3596 4.27699C14.7273 4.09314 15.153 3.97702 15.5884 3.93832C17.485 3.77382 19.1783 5.18655 19.3428 7.10245Z"
      fill={color}
    />
    <Path
      d="M21.2781 16.0532C21.2006 16.9918 20.6007 17.8046 19.5944 18.3561C18.6268 18.8883 17.4075 19.1399 16.198 19.1109C16.8947 18.4819 17.3011 17.6981 17.3785 16.866C17.4753 15.6661 16.9044 14.5147 15.7626 13.5954C15.1143 13.0826 14.3595 12.6762 13.537 12.3762C15.6755 11.7569 18.3655 12.173 20.0201 13.5083C20.9104 14.2244 21.3651 15.1243 21.2781 16.0532Z"
      fill={color}
    />
  </Svg>
);

// Calendar icon - user provided SVG
const CalendarIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 18 21" fill="none">
    <Path
      d="M13.305 2.23521V0.725719C13.305 0.328993 12.976 0 12.5793 0C12.1825 0 11.8535 0.328993 11.8535 0.725719V2.17716H5.56396V0.725719C5.56396 0.328993 5.23497 0 4.83824 0C4.44151 0 4.11252 0.328993 4.11252 0.725719V2.23521C1.49993 2.47712 0.232343 4.035 0.0388181 6.34762C0.0194656 6.62823 0.251696 6.86046 0.522631 6.86046H16.8949C17.1755 6.86046 17.4077 6.61856 17.3787 6.34762C17.1851 4.035 15.9176 2.47712 13.305 2.23521Z"
      fill={color}
    />
    <Path
      d="M16.4497 8.31152H0.967656C0.435462 8.31152 3.05176e-05 8.74692 3.05176e-05 9.27911V15.2397C3.05176e-05 18.1426 1.45147 20.0778 4.83816 20.0778H12.5792C15.9658 20.0778 17.4173 18.1426 17.4173 15.2397V9.27911C17.4173 8.74692 16.9819 8.31152 16.4497 8.31152ZM6.00898 16.4105C5.9606 16.4492 5.91222 16.4976 5.86384 16.5266C5.80578 16.5653 5.74773 16.5944 5.68967 16.6137C5.63161 16.6427 5.57355 16.6621 5.51549 16.6718C5.44776 16.6814 5.3897 16.6911 5.32197 16.6911C5.19618 16.6911 5.07039 16.6621 4.95427 16.6137C4.82848 16.5653 4.73172 16.4976 4.63496 16.4105C4.46078 16.2267 4.35434 15.9751 4.35434 15.7235C4.35434 15.4719 4.46078 15.2203 4.63496 15.0365C4.73172 14.9494 4.82848 14.8817 4.95427 14.8333C5.12844 14.7559 5.32197 14.7365 5.51549 14.7752C5.57355 14.7849 5.63161 14.8043 5.68967 14.8333C5.74773 14.8526 5.80578 14.8817 5.86384 14.9204C5.91222 14.9591 5.9606 14.9978 6.00898 15.0365C6.18316 15.2203 6.2896 15.4719 6.2896 15.7235C6.2896 15.9751 6.18316 16.2267 6.00898 16.4105ZM6.00898 13.0238C5.82513 13.198 5.57355 13.3044 5.32197 13.3044C5.07039 13.3044 4.8188 13.198 4.63496 13.0238C4.46078 12.84 4.35434 12.5884 4.35434 12.3368C4.35434 12.0852 4.46078 11.8336 4.63496 11.6498C4.90589 11.3789 5.33165 11.2918 5.68967 11.4466C5.81546 11.495 5.9219 11.5627 6.00898 11.6498C6.18316 11.8336 6.2896 12.0852 6.2896 12.3368C6.2896 12.5884 6.18316 12.84 6.00898 13.0238ZM9.39567 16.4105C9.21182 16.5847 8.96024 16.6911 8.70866 16.6911C8.45708 16.6911 8.20549 16.5847 8.02164 16.4105C7.84747 16.2267 7.74103 15.9751 7.74103 15.7235C7.74103 15.4719 7.84747 15.2203 8.02164 15.0365C8.37967 14.6785 9.03765 14.6785 9.39567 15.0365C9.56985 15.2203 9.67628 15.4719 9.67628 15.7235C9.67628 15.9751 9.56985 16.2267 9.39567 16.4105ZM9.39567 13.0238C9.34729 13.0625 9.29891 13.1012 9.25053 13.1399C9.19247 13.1786 9.13441 13.2077 9.07636 13.227C9.0183 13.2561 8.96024 13.2754 8.90218 13.2851C8.83445 13.2948 8.77639 13.3044 8.70866 13.3044C8.45708 13.3044 8.20549 13.198 8.02164 13.0238C7.84747 12.84 7.74103 12.5884 7.74103 12.3368C7.74103 12.0852 7.84747 11.8336 8.02164 11.6498C8.10873 11.5627 8.21517 11.495 8.34096 11.4466C8.69898 11.2918 9.12474 11.3789 9.39567 11.6498C9.56985 11.8336 9.67628 12.0852 9.67628 12.3368C9.67628 12.5884 9.56985 12.84 9.39567 13.0238ZM12.7824 16.4105C12.5985 16.5847 12.3469 16.6911 12.0953 16.6911C11.8438 16.6911 11.5922 16.5847 11.4083 16.4105C11.2342 16.2267 11.1277 15.9751 11.1277 15.7235C11.1277 15.4719 11.2342 15.2203 11.4083 15.0365C11.7664 14.6785 12.4243 14.6785 12.7824 15.0365C12.9565 15.2203 13.063 15.4719 13.063 15.7235C13.063 15.9751 12.9565 16.2267 12.7824 16.4105ZM12.7824 13.0238C12.734 13.0625 12.6856 13.1012 12.6372 13.1399C12.5792 13.1786 12.5211 13.2077 12.463 13.227C12.405 13.2561 12.3469 13.2754 12.2889 13.2851C12.2211 13.2948 12.1534 13.3044 12.0953 13.3044C11.8438 13.3044 11.5922 13.198 11.4083 13.0238C11.2342 12.84 11.1277 12.5884 11.1277 12.3368C11.1277 12.0852 11.2342 11.8336 11.4083 11.6498C11.5051 11.5627 11.6019 11.495 11.7276 11.4466C11.9018 11.3692 12.0953 11.3498 12.2889 11.3885C12.3469 11.3982 12.405 11.4176 12.463 11.4466C12.5211 11.4659 12.5792 11.495 12.6372 11.5337C12.6856 11.5724 12.734 11.6111 12.7824 11.6498C12.9565 11.8336 13.063 12.0852 13.063 12.3368C13.063 12.5884 12.9565 12.84 12.7824 13.0238Z"
      fill={color}
    />
  </Svg>
);

// More icon (four dots grid) - user provided SVG
const MoreIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 17 18" fill="none">
    <Path
      d="M13.5856 5.72835C15.1674 5.72835 16.4498 4.44601 16.4498 2.86417C16.4498 1.28234 15.1674 0 13.5856 0C12.0038 0 10.7215 1.28234 10.7215 2.86417C10.7215 4.44601 12.0038 5.72835 13.5856 5.72835Z"
      fill={color}
    />
    <Path
      d="M2.86417 5.72884C4.44601 5.72884 5.72834 4.4465 5.72834 2.86466C5.72834 1.28282 4.44601 0.000488281 2.86417 0.000488281C1.28234 0.000488281 0 1.28282 0 2.86466C0 4.4465 1.28234 5.72884 2.86417 5.72884Z"
      fill={color}
    />
    <Path
      d="M13.5856 17.6292C15.1674 17.6292 16.4498 16.3468 16.4498 14.765C16.4498 13.1832 15.1674 11.9009 13.5856 11.9009C12.0038 11.9009 10.7215 13.1832 10.7215 14.765C10.7215 16.3468 12.0038 17.6292 13.5856 17.6292Z"
      fill={color}
    />
    <Path
      d="M2.86426 17.6292C4.4461 17.6292 5.72843 16.3468 5.72843 14.765C5.72843 13.1832 4.4461 11.9009 2.86426 11.9009C1.28243 11.9009 9.15527e-05 13.1832 9.15527e-05 14.765C9.15527e-05 16.3468 1.28243 17.6292 2.86426 17.6292Z"
      fill={color}
    />
  </Svg>
);

const ScanIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
    <Path d="M0.745071 7.741C0.328993 7.741 0 7.41201 0 6.99593V4.76072C0 2.13845 2.13845 0 4.76072 0H6.99593C7.41201 0 7.741 0.328993 7.741 0.745071C7.741 1.16115 7.41201 1.49014 6.99593 1.49014H4.76072C2.95126 1.49014 1.49014 2.96093 1.49014 4.76072V6.99593C1.49014 7.41201 1.15147 7.741 0.745071 7.741Z" fill={color}/>
    <Path d="M18.6073 7.741C18.2009 7.741 17.8622 7.41201 17.8622 6.99593V4.76072C17.8622 2.95126 16.3914 1.49014 14.5916 1.49014H12.3564C11.9403 1.49014 11.6113 1.15147 11.6113 0.745071C11.6113 0.338669 11.9403 0 12.3564 0H14.5916C17.2139 0 19.3523 2.13845 19.3523 4.76072V6.99593C19.3523 7.41201 19.0233 7.741 18.6073 7.741Z" fill={color}/>
    <Path d="M14.5915 19.3514H13.2465C12.8401 19.3514 12.5015 19.0224 12.5015 18.6063C12.5015 18.1999 12.8305 17.8612 13.2465 17.8612H14.5915C16.401 17.8612 17.8621 16.3904 17.8621 14.5906V13.2553C17.8621 12.8489 18.1911 12.5103 18.6072 12.5103C19.0136 12.5103 19.3523 12.8392 19.3523 13.2553V14.5906C19.3523 17.2129 17.2138 19.3514 14.5915 19.3514Z" fill={color}/>
    <Path d="M6.99593 19.3518H4.76072C2.13845 19.3518 0 17.2134 0 14.5911V12.3559C0 11.9398 0.328993 11.6108 0.745071 11.6108C1.16115 11.6108 1.49014 11.9398 1.49014 12.3559V14.5911C1.49014 16.4006 2.96093 17.8617 4.76072 17.8617H6.99593C7.40233 17.8617 7.741 18.1907 7.741 18.6068C7.741 19.0228 7.41201 19.3518 6.99593 19.3518Z" fill={color}/>
    <Path d="M15.9269 8.93066H14.611H4.74122H3.42525C3.00917 8.93066 2.68018 9.26933 2.68018 9.67574C2.68018 10.0821 3.00917 10.4208 3.42525 10.4208H4.74122H14.611H15.9269C16.343 10.4208 16.672 10.0821 16.672 9.67574C16.672 9.26933 16.343 8.93066 15.9269 8.93066Z" fill={color}/>
    <Path d="M4.74121 11.5533V11.8726C4.74121 13.4789 6.03783 14.7755 7.64409 14.7755H11.7081C13.3144 14.7755 14.611 13.4789 14.611 11.8726V11.5533C14.611 11.4372 14.5239 11.3501 14.4078 11.3501H4.94441C4.8283 11.3501 4.74121 11.4372 4.74121 11.5533Z" fill={color}/>
    <Path d="M4.74121 7.79888V7.47954C4.74121 5.87328 6.03783 4.57666 7.64409 4.57666H11.7081C13.3144 4.57666 14.611 5.87328 14.611 7.47954V7.79888C14.611 7.915 14.5239 8.00208 14.4078 8.00208H4.94441C4.8283 8.00208 4.74121 7.915 4.74121 7.79888Z" fill={color}/>
  </Svg>
);

type TabConfig = {
  name: string;
  label: string;
  icon: React.FC<{ size: number; color: string }>;
};

const tabs: TabConfig[] = [
  { name: 'index', label: 'Home', icon: HomeIcon },
  { name: 'contacts', label: 'Contacts', icon: ContactsIcon },
  { name: 'calendar', label: 'Calendar', icon: CalendarIcon },
  { name: 'more', label: 'More', icon: MoreIcon },
];

// Animated tab content with smooth icon color and label transitions
type AnimatedTabContentProps = {
  isFocused: boolean;
  IconComponent: React.FC<{ size: number; color: string }>;
  label: string;
  index: number;
  activeIndex: number;
};

const AnimatedTabContent = ({ isFocused, IconComponent, label, index, activeIndex }: AnimatedTabContentProps) => {
  // Animate the icon color based on focus state
  const animatedProgress = useSharedValue(isFocused ? 1 : 0);
  
  useEffect(() => {
    animatedProgress.value = withSpring(isFocused ? 1 : 0, {
      damping: 15,
      stiffness: 120,
    });
  }, [isFocused]);
  
  // Animated style for label opacity and scale
  const labelAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: animatedProgress.value,
      transform: [{ scale: interpolate(animatedProgress.value, [0, 1], [0.8, 1]) }],
      width: interpolate(animatedProgress.value, [0, 1], [0, 60]),
    };
  });

  return (
    <View style={styles.tabItemContent}>
      <IconComponent 
        size={22} 
        color={isFocused ? '#FFFFFF' : '#6B7280'} 
      />
      <Animated.View style={[styles.labelContainer, labelAnimatedStyle]}>
        <Text style={styles.activeLabel} numberOfLines={1}>{label}</Text>
      </Animated.View>
    </View>
  );
};

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const [isScanDrawerVisible, setIsScanDrawerVisible] = useState(false);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // Use refs to store measurements (avoids re-render loops)
  const tabMeasurements = useRef<{ x: number; width: number }[]>([]);
  const [measurementsReady, setMeasurementsReady] = useState(false);
  
  // Animated values for pill position and width
  const pillX = useSharedValue(0);
  const pillWidth = useSharedValue(70);
  
  // Animation config for slow, silky feel
  const SPRING_CONFIG = {
    damping: 20,
    stiffness: 100,
    mass: 0.8,
  };

  // Separate config for width animation (slightly slower for more visible effect)
  const WIDTH_SPRING_CONFIG = {
    damping: 22,
    stiffness: 90,
    mass: 1,
  };

  // Update pill when tab changes - use delayed update to catch post-render measurements
  useEffect(() => {
    if (measurementsReady) {
      // Use a small delay to ensure the new active tab has been laid out with its label
      const timer = setTimeout(() => {
        const measurement = tabMeasurements.current[state.index];
        if (measurement) {
          pillX.value = withSpring(measurement.x, SPRING_CONFIG);
          pillWidth.value = withSpring(measurement.width, WIDTH_SPRING_CONFIG);
        }
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [state.index, measurementsReady]);

  // Handle tab measurement - update immediately and trigger animation
  const handleTabMeasure = (index: number, x: number, width: number) => {
    const prevMeasurement = tabMeasurements.current[index];
    const hasChanged = !prevMeasurement || prevMeasurement.x !== x || prevMeasurement.width !== width;
    
    tabMeasurements.current[index] = { x, width };
    
    // If this is the active tab and measurements changed, update the pill
    if (hasChanged && index === state.index && measurementsReady) {
      pillX.value = withSpring(x, SPRING_CONFIG);
      pillWidth.value = withSpring(width, WIDTH_SPRING_CONFIG);
    }
    
    // Check if all tabs are measured for initial setup
    if (!measurementsReady && 
        tabMeasurements.current.length === tabs.length && 
        tabMeasurements.current.every(m => m)) {
      const activePos = tabMeasurements.current[state.index];
      if (activePos) {
        pillX.value = activePos.x;
        pillWidth.value = activePos.width;
        setMeasurementsReady(true);
      }
    }
  };

  // Animated style for the sliding pill
  const animatedPillStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: pillX.value }],
      width: pillWidth.value,
      opacity: measurementsReady ? 1 : 0,
    };
  });

  const handleScanPress = () => {
    setIsScanDrawerVisible(true);
  };

  const handleCloseScanDrawer = () => {
    setIsScanDrawerVisible(false);
  };

  const handleScanQr = () => {
    setIsScanDrawerVisible(false);
    router.push('/scan?mode=qr');
  };

  const handleScanCard = () => {
    setIsScanDrawerVisible(false);
    router.push('/scan?mode=card');
  };

  // Render tab content for both platforms
  const renderTabContent = () => (
    <View style={styles.tabsRow}>
      {/* Animated sliding pill background */}
      <Animated.View style={[styles.slidingPill, animatedPillStyle]} />
      
      {/* Tab items */}
      {tabs.map((tab, index) => {
        const isFocused = state.index === index;
        const IconComponent = tab.icon;

        const onPress = () => {
          navigation.navigate(tab.name);
        };

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabItem}
            onPress={onPress}
            activeOpacity={0.7}
            onLayout={(event) => {
              const { x, width } = event.nativeEvent.layout;
              handleTabMeasure(index, x, width);
            }}
          >
            <View style={styles.tabItemContent}>
              <IconComponent 
                size={22} 
                color={isFocused ? '#FFFFFF' : '#6B7280'} 
              />
              {isFocused && (
                <Text style={styles.activeLabel}>{tab.label}</Text>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {/* Main pill-shaped tab bar with liquid glass */}
      <View style={styles.mainPill}>
        {/* Use GlassView for iOS 26+ with native Liquid Glass, fallback to BlurView */}
        {Platform.OS === 'ios' ? (
          <GlassView style={styles.glassContainer}>
            {renderTabContent()}
          </GlassView>
        ) : (
          <BlurView intensity={60} tint="light" style={styles.blurContainer}>
            {renderTabContent()}
          </BlurView>
        )}
      </View>

      {/* Circular scan button with liquid glass */}
      <View style={styles.scanButton}>
        {Platform.OS === 'ios' ? (
          <GlassView style={styles.scanGlass}>
            <TouchableOpacity 
              style={styles.scanTouchable}
              onPress={handleScanPress}
              activeOpacity={0.7}
            >
              <ScanIcon size={24} color="#6B7280" />
            </TouchableOpacity>
          </GlassView>
        ) : (
          <BlurView intensity={60} tint="light" style={styles.scanBlur}>
            <TouchableOpacity 
              style={styles.scanTouchable}
              onPress={handleScanPress}
              activeOpacity={0.7}
            >
              <ScanIcon size={24} color="#6B7280" />
            </TouchableOpacity>
          </BlurView>
        )}
      </View>

      {/* Scan drawer modal */}
      <ScanDrawer 
        visible={isScanDrawerVisible} 
        onClose={handleCloseScanDrawer}
        onScanQr={handleScanQr}
        onScanCard={handleScanCard}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  mainPill: {
    flex: 1,
    maxWidth: 300,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    // Shadow for depth
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  blurContainer: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around', // Distribute tabs evenly
    paddingHorizontal: 6,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  activeTabItem: {
    backgroundColor: '#1F2937',
  },
  activeLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  scanButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    // Shadow for depth
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  scanBlur: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
  },
  glassContainer: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
  },
  scanGlass: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanTouchable: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slidingPill: {
    position: 'absolute',
    height: 40,
    backgroundColor: '#1F2937',
    borderRadius: 20,
    left: 0,
    top: 8,
  },
  tabItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  labelContainer: {
    overflow: 'hidden',
  },
});
