// ... imports
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
    Briefcase,
    Calendar,
    Camera,
    Crown,
    Eye, EyeOff,
    Flower,
    Gift,
    Lock,
    Mail,
    MapPin,
    Mic,
    Music,
    Palette,
    Phone,
    Truck,
    Utensils,
    Video,
    Wine,
    Zap
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, useColorScheme, View } from 'react-native';
import Animated, {
    Easing,
    Extrapolation,
    FadeInDown,
    interpolate,
    SharedValue,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');
const isSmallDevice = width < 375;
const heightScale = height / 850; 

const ITEM_HEIGHT = 100;
const TITLE_SIZE = isSmallDevice ? 48 : 62;
const SLIDER_HEIGHT = isSmallDevice ? 160 : 220; 
const FOOTER_PADDING = isSmallDevice ? 10 : 20;
const DRAWER_HEIGHT = height * 0.85;

const SLIDES = [
    {
        id: '1',
        title: 'Discover Top Vendors',
        description: 'Access a curated network of premium caterers, photographers, and decorators for your big day.',
    },
    {
        id: '2',
        title: 'Visualise Your Event',
        description: 'See your venue come to life before booking. Our AI Architect builds immersive 3D previews.',
    },
    {
        id: '3',
        title: 'Manage Everything',
        description: 'Track RSVPs, budgets, and timelines in one simple dashboard. Stress-free planning starts here.',
    }
];

const COLUMN_1 = [
    { icon: Utensils, label: 'Catering', color: '#F87171' }, 
    { icon: Music, label: 'Music', color: '#60A5FA' },       
    { icon: Camera, label: 'Photo', color: '#34D399' },      
    { icon: Palette, label: 'Decor', color: '#A78BFA' },     
    { icon: Flower, label: 'Florist', color: '#FBBF24' },    
];

const COLUMN_2 = [
    { icon: Wine, label: 'Bar', color: '#FB923C' },          
    { icon: Mic, label: 'Host', color: '#EC4899' },          
    { icon: Video, label: 'Video', color: '#22D3EE' },       
    { icon: Gift, label: 'Favors', color: '#A3E635' },       
    { icon: Briefcase, label: 'Staff', color: '#94A3B8' },   
];

const COLUMN_3 = [
    { icon: Calendar, label: 'Plan', color: '#818CF8' },     
    { icon: MapPin, label: 'Venue', color: '#F472B6' },      
    { icon: Truck, label: 'Rentals', color: '#2DD4BF' },     
    { icon: Crown, label: 'VIP', color: '#FACC15' },         
    { icon: Zap, label: 'AV', color: '#FB7185' },            
];

const MarqueeColumn = ({ data, duration, reverse = false, isDark }: { data: typeof COLUMN_1, duration: number, reverse?: boolean, isDark: boolean }) => {
    const translateY = useSharedValue(0);
    const containerHeight = data.length * ITEM_HEIGHT;

    useEffect(() => {
        translateY.value = withRepeat(
            withTiming(reverse ? -(containerHeight) : -(containerHeight), {
                duration: duration,
                easing: Easing.linear,
            }),
            -1, 
            false 
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateY: translateY.value }],
        };
    });

    return (
        <View style={styles.columnContainer}>
            <Animated.View style={[styles.columnContent, animatedStyle]}>
                {[...data, ...data, ...data, ...data].map((item, index) => (
                    <View 
                        key={`${item.label}-${index}`} 
                        style={[
                            styles.gridItem, 
                            { 
                                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : item.color + '15',
                                borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'transparent', 
                                borderWidth: isDark ? 1 : 0
                            }
                        ]}
                    >
                       <item.icon size={28} color={item.color} />
                    </View>
                ))}
            </Animated.View>
        </View>
    );
};

const AnimatedPaginator = ({ count, scrollX, isDark }: { count: number, scrollX: SharedValue<number>, isDark: boolean }) => {
    return (
        <View style={styles.paginatorContainer}>
            {Array.from({ length: count }).map((_, i) => {
                const animatedDotStyle = useAnimatedStyle(() => {
                    const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
                    const dotWidth = interpolate(
                        scrollX.value,
                        inputRange,
                        [8, 24, 8],
                        Extrapolation.CLAMP
                    );
                    const opacity = interpolate(
                        scrollX.value,
                        inputRange,
                        [0.5, 1, 0.5],
                        Extrapolation.CLAMP
                    );
                    return {
                        width: dotWidth,
                        opacity: opacity,
                    };
                });

                return (
                    <Animated.View 
                        key={i} 
                        style={[
                            styles.dot, 
                            { backgroundColor: isDark ? '#FFFFFF' : '#111827' },
                            animatedDotStyle
                        ]} 
                    />
                );
            })}
        </View>
    );
}

const SlideItem = ({ item, index, scrollX, textColor, subtextColor, titleSize }: any) => {
    const animatedStyle = useAnimatedStyle(() => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
        
        const opacity = interpolate(
            scrollX.value,
            inputRange,
            [0, 1, 0],
            Extrapolation.CLAMP
        );
        
        const translateY = interpolate(
            scrollX.value,
            inputRange,
            [20, 0, 20],
            Extrapolation.CLAMP
        );
        
        const scale = interpolate(
            scrollX.value,
            inputRange,
            [0.9, 1, 0.9],
            Extrapolation.CLAMP
        );
        
        return {
            opacity,
            transform: [{ translateY }, { scale }]
        };
    });

    return (
        <Animated.View style={[styles.slideItem, animatedStyle]}>
            <Text style={[styles.heroTitle, { color: textColor, fontSize: titleSize }]}>{item.title}</Text>
            <Text style={[styles.heroSubtitle, { color: subtextColor }]}>{item.description}</Text>
        </Animated.View>
    );
};

// ============ LOGIN DRAWER COMPONENT ============
const LoginDrawer = ({ 
    visible, 
    onClose, 
    isDark 
}: { 
    visible: boolean; 
    onClose: () => void; 
    isDark: boolean;
}) => {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [activeTab, setActiveTab] = useState<'email' | 'phone'>('email');
    const [showPassword, setShowPassword] = useState(false);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    
    // Track if drawer should be rendered (stays true during exit animation)
    const [isRendered, setIsRendered] = useState(false);
    
    // Animation state
    const translateY = useSharedValue(DRAWER_HEIGHT);
    const backdropOpacity = useSharedValue(0);
    const scale = useSharedValue(0.95);

    // Gesture handling for swipe down to dismiss
    const startY = useSharedValue(0);
    const gestureTranslateY = useSharedValue(0);

    // Tab transition animation (0 = email, 1 = phone)
    const tabTransition = useSharedValue(0);

    // Theme Colors - Enhanced with accent colors from global.css
    const bgDrawer = isDark ? '#0F172A' : '#FFFFFF';
    const textColor = isDark ? '#F8FAFC' : '#0F172A';
    const subtextColor = isDark ? '#94A3B8' : '#64748B';
    const inputBg = isDark ? 'rgba(30,41,59,0.8)' : 'rgba(241,245,249,0.9)';
    const inputBorder = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.08)';
    const inputFocusBorder = isDark ? '#7C3AED' : '#4F46E5';
    const primaryBtnBg = isDark ? '#FFFFFF' : '#111827';
    const primaryBtnText = isDark ? '#000000' : '#FFFFFF';
    const accentPurple = '#7C3AED';
    const accentGreen = '#10B981';

    useEffect(() => {
        if (visible) {
            // Mount the drawer first, then animate
            setIsRendered(true);
            // Smooth spring animation for premium feel - slide up
            backdropOpacity.value = withTiming(1, { duration: 400 });
            translateY.value = withTiming(0, { 
                duration: 800, 
                easing: Easing.out(Easing.cubic) 
            });
            scale.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
        } else if (isRendered) {
            // Slow slide down animation - matching the slide up feel
            backdropOpacity.value = withTiming(0, { duration: 600 });
            translateY.value = withTiming(DRAWER_HEIGHT, { 
                duration: 800, 
                easing: Easing.in(Easing.cubic) 
            });
            scale.value = withTiming(0.95, { duration: 600, easing: Easing.in(Easing.cubic) });
            // Unmount after animation completes
            setTimeout(() => {
                setIsRendered(false);
            }, 850);
        }
    }, [visible]);

    // Animate tab transition when activeTab changes
    useEffect(() => {
        tabTransition.value = withTiming(activeTab === 'email' ? 0 : 1, {
            duration: 400,
            easing: Easing.out(Easing.cubic)
        });
    }, [activeTab]);

    const handleGestureStart = (y: number) => {
        startY.value = y;
    };

    const handleGestureMove = (y: number) => {
        const delta = y - startY.value;
        if (delta > 0) {
            gestureTranslateY.value = delta * 0.5; // Resistance effect
        }
    };

    const handleGestureEnd = (y: number) => {
        const delta = y - startY.value;
        if (delta > 100) {
            // Dismiss if dragged down more than 100px
            onClose();
        }
        gestureTranslateY.value = withTiming(0, { duration: 200 });
    };

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: backdropOpacity.value,
    }));

    const drawerStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value + gestureTranslateY.value },
            { scale: scale.value }
        ],
    }));

    // Animated styles for tab content
    const emailInputStyle = useAnimatedStyle(() => ({
        opacity: interpolate(tabTransition.value, [0, 1], [1, 0]),
        transform: [{ translateX: interpolate(tabTransition.value, [0, 1], [0, -20]) }],
        position: 'absolute' as const,
        width: '100%',
        zIndex: tabTransition.value < 0.5 ? 1 : 0,
    }));

    const phoneInputStyle = useAnimatedStyle(() => ({
        opacity: interpolate(tabTransition.value, [0, 1], [0, 1]),
        transform: [{ translateX: interpolate(tabTransition.value, [0, 1], [20, 0]) }],
        position: 'absolute' as const,
        width: '100%',
        zIndex: tabTransition.value >= 0.5 ? 1 : 0,
    }));

    // Animated style for sliding toggle indicator
    const toggleIndicatorStyle = useAnimatedStyle(() => {
        // Calculate half the container width minus padding for the slide distance
        const slideDistance = (width - 56) / 2; // 56 = 24*2 padding + 4*2 indicator margin
        return {
            transform: [{ 
                translateX: interpolate(tabTransition.value, [0, 1], [0, slideDistance])
            }],
        };
    });

    if (!isRendered) return null;

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {/* Backdrop with blur effect */}
            <TouchableWithoutFeedback onPress={onClose}>
                <Animated.View 
                    style={[
                        drawerStyles.backdrop, 
                        { backgroundColor: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(15,23,42,0.5)' },
                        backdropStyle
                    ]} 
                />
            </TouchableWithoutFeedback>

            {/* Drawer */}
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <Animated.View 
                    style={[
                        drawerStyles.drawer, 
                        { 
                            backgroundColor: bgDrawer, 
                            paddingBottom: insets.bottom + 24,
                            borderWidth: isDark ? 1 : 0,
                            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'transparent',
                        },
                        drawerStyle
                    ]}
                    onTouchStart={(e) => handleGestureStart(e.nativeEvent.pageY)}
                    onTouchMove={(e) => handleGestureMove(e.nativeEvent.pageY)}
                    onTouchEnd={(e) => handleGestureEnd(e.nativeEvent.pageY)}
                >
                    {/* Gradient Handle Indicator */}
                    <View style={drawerStyles.handleContainer}>
                        <LinearGradient
                            colors={[accentPurple, '#06B6D4']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={drawerStyles.handleIndicator}
                        />
                    </View>

                    {/* Header with subtle gradient text effect */}
                    <Text style={[drawerStyles.title, { color: textColor }]}>Welcome Back</Text>
                    <Text style={[drawerStyles.subtitle, { color: subtextColor }]}>
                        Sign in to continue planning your perfect events.
                    </Text>

                    {/* Toggle Switch with Sliding Indicator */}
                    <View style={[drawerStyles.toggleContainer, { backgroundColor: inputBg, borderColor: inputBorder }]}>
                        {/* Animated Sliding Indicator */}
                        <Animated.View 
                            style={[
                                drawerStyles.toggleIndicator,
                                { backgroundColor: isDark ? 'rgba(124,58,237,0.15)' : '#FFFFFF' },
                                toggleIndicatorStyle
                            ]} 
                        />
                        
                        {/* Email Tab Button */}
                        <TouchableOpacity 
                            style={drawerStyles.toggleBtn}
                            onPress={() => setActiveTab('email')}
                            activeOpacity={0.7}
                        >
                            <Mail size={16} color={activeTab === 'email' ? accentPurple : subtextColor} style={{ marginRight: 6 }} />
                            <Text style={[
                                drawerStyles.toggleText, 
                                activeTab === 'email' ? { color: accentPurple } : { color: subtextColor }
                            ]}>
                                Email
                            </Text>
                        </TouchableOpacity>
                        
                        {/* Phone Tab Button */}
                        <TouchableOpacity 
                            style={drawerStyles.toggleBtn}
                            onPress={() => setActiveTab('phone')}
                            activeOpacity={0.7}
                        >
                            <Phone size={16} color={activeTab === 'phone' ? accentPurple : subtextColor} style={{ marginRight: 6 }} />
                            <Text style={[
                                drawerStyles.toggleText, 
                                activeTab === 'phone' ? { color: accentPurple } : { color: subtextColor }
                            ]}>
                                Phone
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Input Fields with Smooth Tab Transitions */}
                    <View style={drawerStyles.form}>
                        {/* Tab Content Container - Fixed height for transition */}
                        <View style={{ height: 80, position: 'relative', marginBottom: 8 }}>
                            {/* Email Input - Animated */}
                            <Animated.View style={[drawerStyles.inputGroup, emailInputStyle]}>
                                <Text style={[drawerStyles.label, { color: textColor }]}>Email Address</Text>
                                <View style={[
                                    drawerStyles.inputContainer, 
                                    { 
                                        backgroundColor: inputBg,
                                        borderWidth: 1.5,
                                        borderColor: focusedInput === 'email' ? inputFocusBorder : inputBorder,
                                    }
                                ]}>
                                    <Mail size={20} color={focusedInput === 'email' ? inputFocusBorder : subtextColor} />
                                    <TextInput 
                                        style={[drawerStyles.input, { color: textColor }]} 
                                        placeholder="you@example.com"
                                        placeholderTextColor={subtextColor}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        autoComplete="email"
                                        onFocus={() => setFocusedInput('email')}
                                        onBlur={() => setFocusedInput(null)}
                                        editable={activeTab === 'email'}
                                    />
                                </View>
                            </Animated.View>

                            {/* Phone Input - Animated */}
                            <Animated.View style={[drawerStyles.inputGroup, phoneInputStyle]}>
                                <Text style={[drawerStyles.label, { color: textColor }]}>Phone Number</Text>
                                <View style={[
                                    drawerStyles.inputContainer, 
                                    { 
                                        backgroundColor: inputBg,
                                        borderWidth: 1.5,
                                        borderColor: focusedInput === 'phone' ? inputFocusBorder : inputBorder,
                                    }
                                ]}>
                                    <Phone size={20} color={focusedInput === 'phone' ? inputFocusBorder : subtextColor} />
                                    <TextInput 
                                        style={[drawerStyles.input, { color: textColor }]} 
                                        placeholder="+1 (555) 000-0000"
                                        placeholderTextColor={subtextColor}
                                        keyboardType="phone-pad"
                                        onFocus={() => setFocusedInput('phone')}
                                        onBlur={() => setFocusedInput(null)}
                                        editable={activeTab === 'phone'}
                                    />
                                </View>
                            </Animated.View>
                        </View>

                        <View style={drawerStyles.inputGroup}>
                            <Text style={[drawerStyles.label, { color: textColor }]}>Password</Text>
                            <View style={[
                                drawerStyles.inputContainer, 
                                { 
                                    backgroundColor: inputBg,
                                    borderWidth: 1.5,
                                    borderColor: focusedInput === 'password' ? inputFocusBorder : inputBorder,
                                }
                            ]}>
                                <Lock size={20} color={focusedInput === 'password' ? inputFocusBorder : subtextColor} />
                                <TextInput 
                                    style={[drawerStyles.input, { color: textColor }]} 
                                    placeholder="••••••••"
                                    placeholderTextColor={subtextColor}
                                    secureTextEntry={!showPassword}
                                    autoComplete="password"
                                    onFocus={() => setFocusedInput('password')}
                                    onBlur={() => setFocusedInput(null)}
                                />
                                <TouchableOpacity 
                                    onPress={() => setShowPassword(!showPassword)}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    {showPassword ? (
                                        <EyeOff size={20} color={subtextColor} />
                                    ) : (
                                        <Eye size={20} color={subtextColor} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={drawerStyles.rowBetween}>
                            <TouchableOpacity style={drawerStyles.checkboxRow} activeOpacity={0.7}>
                                <View style={[
                                    drawerStyles.checkbox, 
                                    { borderColor: subtextColor, backgroundColor: 'transparent' }
                                ]} />
                                <Text style={[drawerStyles.smallText, { color: subtextColor }]}>Remember me</Text>
                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/(auth)/forgot-password')}>
                                <Text style={[drawerStyles.forgotPass, { color: accentPurple }]}>Forgot Password?</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Enhanced Login Button with Gradient Option */}
                    <TouchableOpacity 
                        style={[drawerStyles.loginBtn, { backgroundColor: primaryBtnBg }]} 
                        activeOpacity={0.85}
                    >
                        <Text style={[drawerStyles.loginBtnText, { color: primaryBtnText }]}>Sign In</Text>
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={drawerStyles.dividerRow}>
                        <View style={[drawerStyles.divider, { backgroundColor: inputBorder }]} />
                        <Text style={[drawerStyles.dividerText, { color: subtextColor }]}>or continue with</Text>
                        <View style={[drawerStyles.divider, { backgroundColor: inputBorder }]} />
                    </View>

                    {/* Enhanced Social Buttons */}
                    <View style={drawerStyles.socialRow}>
                        <TouchableOpacity 
                            style={[
                                drawerStyles.socialBtn, 
                                { 
                                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                                    borderWidth: 1,
                                    borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                                }
                            ]}
                            activeOpacity={0.7}
                        >
                            <FontAwesome5 name="apple" size={20} color={textColor} />
                            <Text style={[drawerStyles.socialText, { color: textColor }]}>Apple</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[
                                drawerStyles.socialBtn, 
                                { 
                                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                                    borderWidth: 1,
                                    borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                                }
                            ]}
                            activeOpacity={0.7}
                        >
                            <FontAwesome5 name="google" size={18} color={isDark ? '#FFFFFF' : '#4285F4'} />
                            <Text style={[drawerStyles.socialText, { color: textColor }]}>Google</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={drawerStyles.footer}>
                        <Text style={[drawerStyles.footerText, { color: subtextColor }]}>New to EventVerse? </Text>
                        <TouchableOpacity 
                            onPress={() => { onClose(); router.push('/(auth)/signup'); }}
                            activeOpacity={0.7}
                        >
                            <Text style={[drawerStyles.signUpLink, { color: accentGreen }]}>Create account</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </TouchableWithoutFeedback>
        </View>
    );
};

// ============ MAIN ONBOARDING SCREEN ============
export default function OnboardingScreen() {
  const { completeOnboarding } = useOnboardingStore();
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showLogin, setShowLogin] = useState(false);
  const flatListRef = useRef<Animated.FlatList<any>>(null);
  
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
      onScroll: (event) => {
          scrollX.value = event.contentOffset.x;
      },
  });

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
        flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
        completeOnboarding();
        setShowLogin(true);
    }
  };

  const handleLogin = () => {
    setShowLogin(true); 
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
      if (viewableItems.length > 0) {
          setCurrentIndex(viewableItems[0].index);
      }
  }).current;

  const backgroundColor = isDark ? '#0F172A' : '#FFFFFF'; 
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';
  const primaryBtnBg = isDark ? '#FFFFFF' : '#111827';
  const primaryBtnText = isDark ? '#000000' : '#FFFFFF';
  const secondaryBtnText = isDark ? '#818CF8' : '#4F46E5';

  return (
    <>
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
          <StatusBar style={isDark ? "light" : "dark"} />
          
          <Animated.View 
              entering={FadeInDown.delay(100).springify()} 
              style={styles.header}
          >
              <Text style={[styles.appName, { color: textColor }]}>EventVerse.</Text>
          </Animated.View>

          {/* Hero: Persistent Grid Animation */}
          <Animated.View 
              entering={FadeInDown.delay(200).duration(800)} 
              style={styles.gridContainer}
              pointerEvents="none"
          >
               <MarqueeColumn data={COLUMN_1} duration={25000} isDark={isDark} />
               <MarqueeColumn data={COLUMN_2} duration={20000} reverse isDark={isDark} />
               <MarqueeColumn data={COLUMN_3} duration={28000} isDark={isDark} />
               
               <LinearGradient
                  colors={[backgroundColor, isDark ? 'rgba(15,23,42,0)' : 'rgba(255,255,255,0)']}
                  style={[styles.gradientMask, { top: 0, height: 100 * heightScale }]}
                  pointerEvents="none"
              />
               <LinearGradient
                  colors={[isDark ? 'rgba(15,23,42,0)' : 'rgba(255,255,255,0)', backgroundColor]}
                  style={[styles.gradientMask, { bottom: 0, height: 150 * heightScale }]}
                  pointerEvents="none"
              />
          </Animated.View>

          {/* Content Slider */}
          <View style={[styles.footer, { paddingBottom: FOOTER_PADDING }]}>
              <AnimatedPaginator count={SLIDES.length} scrollX={scrollX} isDark={isDark} />

              <View style={{ height: SLIDER_HEIGHT }}> 
                  <Animated.FlatList 
                      ref={flatListRef}
                      data={SLIDES}
                      horizontal
                      pagingEnabled
                      showsHorizontalScrollIndicator={false}
                      keyExtractor={(item: any) => item.id}
                      onScroll={onScroll}
                      scrollEventThrottle={16}
                      onViewableItemsChanged={onViewableItemsChanged}
                      viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
                      renderItem={({ item, index }: any) => (
                          <SlideItem 
                              item={item} 
                              index={index} 
                              scrollX={scrollX} 
                              textColor={textColor} 
                              subtextColor={subtextColor}
                              titleSize={TITLE_SIZE}
                          />
                      )}
                  />
              </View>

              <Animated.View 
                  entering={FadeInDown.delay(400).springify()} 
                  style={styles.actionButtons}
              >

                <TouchableOpacity 
                      style={[styles.primaryButton, { backgroundColor: primaryBtnBg }]} 
                      onPress={handleNext} 
                      activeOpacity={0.9}
                  >
                      <Text style={[styles.primaryButtonText, { color: primaryBtnText }]}>
                          {currentIndex === SLIDES.length - 1 ? 'Create account' : 'Next'}
                      </Text>
                  </TouchableOpacity>

                <TouchableOpacity 
                      style={styles.secondaryButton}
                      activeOpacity={0.7}
                      onPress={handleLogin}
                  >
                      <Text style={[styles.secondaryButtonText, { color: secondaryBtnText }]}>I have an account</Text>
                  </TouchableOpacity>

                  
              </Animated.View>
          </View>
      </SafeAreaView>

      <LoginDrawer visible={showLogin} onClose={() => setShowLogin(false)} isDark={isDark} />
    </>
  );
}

// ============ ONBOARDING STYLES ============
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 10,
    alignItems: 'center',
    zIndex: 10,
    height: 50,
  },
  appName: {
    fontSize: 22,
    fontFamily: 'Montserrat_600SemiBold',
    letterSpacing: 1,
  },
  gridContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 20,
    marginHorizontal: 20,
    overflow: 'hidden',
  },
  columnContainer: {
    width: (width - 60) / 3,
    height: '100%',
    overflow: 'hidden',
    alignItems: 'center',
  },
  columnContent: {
      alignItems: 'center', 
  },
  gridItem: {
    width: 80,
    height: ITEM_HEIGHT * 0.8,
    borderRadius: 20,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientMask: {
      position: 'absolute',
      left: 0,
      right: 0,
      zIndex: 5,
  },
  footer: {
      position: 'relative',
      zIndex: 999,
      paddingTop: 20,
      paddingBottom: 60,
      backgroundColor: 'transparent',
  },
  slideItem: {
      width: width,
      alignItems: 'center',
      paddingHorizontal: 20,
      justifyContent: 'center'
  },
  heroTitle: {
      fontFamily: 'Montserrat_300Light',
      textAlign: 'center',
      marginBottom: 16,
      letterSpacing: -1,
      textAlignVertical: 'center',
      includeFontPadding: false,
  },
  heroSubtitle: {
      fontSize: 16,
      fontFamily: 'Montserrat_400Regular',
      textAlign: 'center',
      lineHeight: 24,
  },
  paginatorContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginVertical: 20,
      marginTop: 10,
      gap: 6,
      height: 10,
      alignItems: 'center'
  },
  dot: {
      height: 8,
      borderRadius: 4,
      backgroundColor: '#E5E7EB',
  },
  actionButtons: {
      position: 'relative',
      zIndex: 9999,
      gap: 12,
      paddingHorizontal: 24,
      alignItems: 'center',
  },
  primaryButton: {
      width: '100%',
      paddingVertical: 18,
      borderRadius: 100,
      alignItems: 'center',
  },
  primaryButtonText: {
      fontSize: 18,
      fontFamily: 'Montserrat_600SemiBold',
      letterSpacing: 1,
  },
  secondaryButton: {
      paddingVertical: 16,
      paddingHorizontal: 32,
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
  },
  secondaryButtonText: {
      fontSize: 16,
      fontFamily: 'Montserrat_600SemiBold',
      letterSpacing: 1,
  },
});

// ============ DRAWER STYLES ============
const drawerStyles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    drawer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: DRAWER_HEIGHT,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
    },
    handleContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    handleIndicator: {
        width: 48,
        height: 5,
        borderRadius: 10,
    },
    title: {
        fontSize: 28,
        fontFamily: 'Montserrat',
        marginBottom: 8,
        fontWeight: 400,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 13,
        fontFamily: 'Montserrat_400Regular',
        lineHeight: 22,
        marginBottom: 24,
    },
    toggleContainer: {
        flexDirection: 'row',
        padding: 4,
        borderRadius: 16,
        marginBottom: 24,
        // borderWidth: 1,
        position: 'relative',
    },
    toggleIndicator: {
        position: 'absolute',
        top: 4,
        left: 4,
        width: '50%',
        height: '100%',
        borderRadius: 12,
        // shadowColor: '#000',
        // shadowOffset: { width: 0, height: 2 },
        // shadowOpacity: 0.08,
        // shadowRadius: 4,
        // borderColor: '#E5E7EB',
        // borderWidth: 1,
        elevation: 3,
    },
    toggleBtn: {
        flex: 1,
        flexDirection: 'row',
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        zIndex: 1,
    },
    activeToggleBtn: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    toggleText: {
        fontFamily: 'Montserrat_400Regular',
        fontSize: 14,
    },
    form: {
        gap: 16,
        marginBottom: 24,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontFamily: 'Montserrat_400Regular',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        height: 56,
        borderRadius: 16,
        gap: 12,
    },
    input: {
        flex: 1,
        fontFamily: 'Montserrat_400Regular',
        fontSize: 16,
        height: '100%',
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderRadius: 6,
    },
    smallText: {
        fontFamily: 'Montserrat_400Regular',
        fontSize: 14,
    },
    forgotPass: {
        fontFamily: 'Montserrat_600SemiBold',
        fontSize: 14,
        color: '#EF4444',
    },
    loginBtn: {
        width: '100%',
        height: 56,
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        // shadowColor: '#000',
        // shadowOffset: { width: 0, height: 4 },
        // shadowOpacity: 0.2,
        // shadowRadius: 5,
        elevation: 5,
    },
    loginBtnText: {
        fontSize: 18,
        fontFamily: 'Montserrat_500SemiBold',
        letterSpacing: 2,
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginBottom: 24,
    },
    divider: {
        flex: 1,
        height: 1,
    },
    dividerText: {
        fontFamily: 'Montserrat_400Regular',
        fontSize: 12,
    },
    socialRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 32,
    },
    socialBtn: {
        flex: 1,
        height: 56,
        borderRadius: 100,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    socialText: {
        fontFamily: 'Montserrat_400Regular',
        fontSize: 16,
    },
    googleCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    googleText: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#4285F4',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerText: {
        fontFamily: 'Montserrat_400Regular',
        fontSize: 14,
    },
    signUpLink: {
        fontFamily: 'Montserrat_600SemiBold',
        fontSize: 14,
        color: '#22C55E',
    },
});
