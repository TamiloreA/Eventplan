import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
    Apple,
    Eye, EyeOff,
    Lock,
    Mail, Phone
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
    Dimensions, Keyboard,
    StyleSheet, Text, TextInput,
    TouchableOpacity, TouchableWithoutFeedback,
    useColorScheme, View
} from 'react-native';
import Animated, {
    Easing,
    FadeIn,
    SlideInUp,
    SlideOutUp
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [activeTab, setActiveTab] = useState<'email' | 'phone'>('email');
  const [showPassword, setShowPassword] = useState(false);

  // Theme Colors
  const bgBackdrop = isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.3)';
  const bgDrawer = isDark ? '#0F172A' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';
  const inputBg = isDark ? '#1E293B' : '#F1F5F9';
  const primaryBtnBg = isDark ? '#FFFFFF' : '#111827';
  const primaryBtnText = isDark ? '#000000' : '#FFFFFF';

  const handleDismiss = () => {
    if (router.canGoBack()) {
        router.back();
    } else {
        router.replace('/');
    }
  };

  return (
    <TouchableWithoutFeedback onPress={handleDismiss}>
        <View style={styles.container}>
            <StatusBar style="light" />
            
            {/* Backdrop Blur */}
            <Animated.View 
                entering={FadeIn.duration(400)}
                style={[styles.backdrop, { backgroundColor: bgBackdrop }]}
            >
                {/* Ensure blur package is active or fallback to opacity */}
            </Animated.View>

            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <Animated.View 
                    entering={SlideInUp.duration(5000).easing(Easing.out(Easing.quad))}
                    exiting={SlideOutUp.duration(600)}
                    style={[styles.drawer, { backgroundColor: bgDrawer }]}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.handleIndicator} />
                        <Text style={[styles.title, { color: textColor }]}>Get Started now</Text>
                        <Text style={[styles.subtitle, { color: subtextColor }]}>
                            Log in to your account to seamlessy browse, explore, and manage your events.
                        </Text>
                    </View>

                    {/* Toggle Switch */}
                    <View style={[styles.toggleContainer, { backgroundColor: inputBg }]}>
                        <TouchableOpacity 
                            style={[
                                styles.toggleBtn, 
                                activeTab === 'email' && styles.activeToggleBtn
                            ]}
                            onPress={() => setActiveTab('email')}
                        >
                            <Text style={[
                                styles.toggleText, 
                                activeTab === 'email' ? styles.activeToggleText : { color: subtextColor }
                            ]}>
                                Email
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[
                                styles.toggleBtn, 
                                activeTab === 'phone' && styles.activeToggleBtn
                            ]}
                            onPress={() => setActiveTab('phone')}
                        >
                            <Text style={[
                                styles.toggleText, 
                                activeTab === 'phone' ? styles.activeToggleText : { color: subtextColor }
                            ]}>
                                Phone Number
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Inputs */}
                    <View style={styles.form}>
                        {activeTab === 'email' ? (
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: textColor }]}>Email</Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg }]}>
                                    <Mail size={20} color={subtextColor} style={styles.inputIcon} />
                                    <TextInput 
                                        style={[styles.input, { color: textColor }]} 
                                        placeholder="user@example.com"
                                        placeholderTextColor={subtextColor}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                    />
                                </View>
                            </View>
                        ) : (
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: textColor }]}>Phone Number</Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg }]}>
                                    <Phone size={20} color={subtextColor} style={styles.inputIcon} />
                                    <TextInput 
                                        style={[styles.input, { color: textColor }]} 
                                        placeholder="+1 234 567 8900"
                                        placeholderTextColor={subtextColor}
                                        keyboardType="phone-pad"
                                    />
                                </View>
                            </View>
                        )}

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: textColor }]}>Password</Text>
                            <View style={[styles.inputContainer, { backgroundColor: inputBg }]}>
                                <Lock size={20} color={subtextColor} style={styles.inputIcon} />
                                <TextInput 
                                    style={[styles.input, { color: textColor }]} 
                                    placeholder="Enter your password"
                                    placeholderTextColor={subtextColor}
                                    secureTextEntry={!showPassword}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    {showPassword ? (
                                        <EyeOff size={20} color={subtextColor} />
                                    ) : (
                                        <Eye size={20} color={subtextColor} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                        
                        <View style={styles.rowBetween}>
                            <TouchableOpacity style={styles.checkboxRow}>
                                <View style={[styles.checkbox, { borderColor: subtextColor }]} />
                                <Text style={[styles.smallText, { color: textColor }]}>Remember me</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                                <Text style={styles.forgotPass}>Forgot Password?</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Action Button */}
                    <TouchableOpacity 
                        style={[styles.loginBtn, { backgroundColor: primaryBtnBg }]}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.loginBtnText, { color: primaryBtnText }]}>Login</Text>
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.dividerRow}>
                        <View style={[styles.divider, { backgroundColor: inputBg }]} />
                        <Text style={[styles.dividerText, { color: subtextColor }]}>Or Sign In With</Text>
                        <View style={[styles.divider, { backgroundColor: inputBg }]} />
                    </View>

                    {/* Socials */}
                    <View style={styles.socialRow}>
                        <TouchableOpacity style={[styles.socialBtn, { backgroundColor: inputBg }]}>
                            <Apple size={24} color={textColor} fill={textColor} />
                            <Text style={[styles.socialText, { color: textColor }]}>Apple</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.socialBtn, { backgroundColor: inputBg }]}>
                            {/* Simple G Circle representation */}
                            <View style={styles.googleCircle}>
                                <Text style={styles.googleText}>G</Text>
                            </View>
                            <Text style={[styles.socialText, { color: textColor }]}>Google</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: subtextColor }]}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                            <Text style={styles.signUpLink}>Sign up</Text>
                        </TouchableOpacity>
                    </View>

                </Animated.View>
            </TouchableWithoutFeedback>
        </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  drawer: {
    width: '100%',
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    minHeight: height * 0.75, // Take up 75% of screen
  },
  handleIndicator: {
      width: 40,
      height: 4,
      backgroundColor: '#CBD5E1', 
      borderRadius: 10,
      alignSelf: 'center',
      marginBottom: 20
  },
  header: {
      marginBottom: 24
  },
  title: {
      fontSize: 28,
      fontFamily: 'Montserrat_600SemiBold',
      marginBottom: 8,
      letterSpacing: -0.5
  },
  subtitle: {
      fontSize: 14,
      fontFamily: 'Montserrat_400Regular',
      lineHeight: 22
  },
  toggleContainer: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 16,
      marginBottom: 24
  },
  toggleBtn: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 12,
  },
  activeToggleBtn: {
      backgroundColor: '#FFFFFF', // Need dynamic logic if dark mode inverse
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
  },
  toggleText: {
      fontFamily: 'Montserrat_600SemiBold',
      fontSize: 14,
  },
  activeToggleText: {
      color: '#0F172A', // Always dark on white active pill
  },
  form: {
      gap: 16,
      marginBottom: 24
  },
  inputGroup: {
      gap: 8
  },
  label: {
      fontSize: 14,
      fontFamily: 'Montserrat_600SemiBold',
  },
  inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      height: 56,
      borderRadius: 16,
      gap: 12
  },
  inputIcon: {
      opacity: 0.5
  },
  input: {
      flex: 1,
      fontFamily: 'Montserrat_400Regular',
      fontSize: 16,
      height: '100%'
  },
  rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 4
  },
  checkboxRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8
  },
  checkbox: {
      width: 20,
      height: 20,
      borderWidth: 2,
      borderRadius: 6
  },
  smallText: {
      fontFamily: 'Montserrat_400Regular',
      fontSize: 14
  },
  forgotPass: {
      fontFamily: 'Montserrat_600SemiBold',
      fontSize: 14,
      color: '#EF4444' // Red-500
  },
  loginBtn: {
      width: '100%',
      height: 56,
      borderRadius: 100,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 5,
      elevation: 5,
  },
  loginBtnText: {
      fontSize: 18,
      fontFamily: 'Montserrat_600SemiBold',
      letterSpacing: 0.5
  },
  dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      marginBottom: 24
  },
  divider: {
      flex: 1,
      height: 1
  },
  dividerText: {
      fontFamily: 'Montserrat_400Regular',
      fontSize: 12
  },
  socialRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 32
  },
  socialBtn: {
      flex: 1,
      height: 56,
      borderRadius: 100,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10
  },
  socialText: {
      fontFamily: 'Montserrat_600SemiBold',
      fontSize: 16
  },
  googleCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: '#FFF',
      justifyContent: 'center',
      alignItems: 'center'
  },
  googleText: {
      fontWeight: 'bold',
      fontSize: 16,
      color: 'blue'
  },
  footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center'
  },
  footerText: {
      fontFamily: 'Montserrat_400Regular',
      fontSize: 14
  },
  signUpLink: {
      fontFamily: 'Montserrat_600SemiBold',
      fontSize: 14,
      color: '#22C55E' // Green-500 match Uber aesthetic or use branding
  }
});
