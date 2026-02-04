import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Image, Alert, Platform, Linking, ActivityIndicator } from 'react-native';
import { ArrowLeft, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import * as Calendar from 'expo-calendar';
import { Gesture, GestureDetector, Directions } from 'react-native-gesture-handler';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  Easing,
  runOnJS,
  interpolate,
  FadeIn,
  FadeOut,
  Layout
} from 'react-native-reanimated';
import { useCalendarStore } from '@/store/calendarStore';
import type { CalendarEvent, CalendarProvider } from '@/types/calendar';

// Unified event type for both device and third-party calendars
type UnifiedEvent = {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  notes?: string;
  location?: string;
  provider: 'device' | CalendarProvider;
  attendees?: string[]; // Email addresses of attendees
};

type EventProps = {
  title: string;
  timeRange: string;
  description?: string;
  attendees?: string[];
  provider?: 'device' | CalendarProvider;
};

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const TimelineEvent = ({ title, timeRange, description, attendees, provider }: EventProps) => {
  // Get provider badge color and text
  const getProviderInfo = () => {
    switch (provider) {
      case 'google':
        return { color: '#4285F4', text: 'Google' };
      case 'outlook':
        return { color: '#0078D4', text: 'Outlook' };
      case 'calendly':
        return { color: '#006BFF', text: 'Calendly' };
      case 'device':
      default:
        return { color: '#6B7280', text: 'Device' };
    }
  };

  const providerInfo = getProviderInfo();

  // Generate avatar colors based on email
  const getAvatarColor = (email: string) => {
    const colors = ['#FFD700', '#FF8A80', '#4285F4', '#34A853', '#9C27B0', '#FF9800', '#00BCD4'];
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  // Get initials from email
  const getInitials = (email: string) => {
    const name = email.split('@')[0];
    const parts = name.split(/[._-]/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const displayAttendees = attendees?.slice(0, 3) || [];
  const extraCount = (attendees?.length || 0) - 3;

  return (
    <View style={styles.eventCardContainer}>
      <View style={styles.eventCard}>
        <View style={styles.eventContent}>
          <View style={styles.eventTitleRow}>
            <Text style={styles.eventTitle}>{title}</Text>
            {provider && provider !== 'device' && (
              <View style={[styles.providerBadge, { backgroundColor: providerInfo.color }]}>
                <Text style={styles.providerBadgeText}>{providerInfo.text}</Text>
              </View>
            )}
          </View>
          <Text style={styles.eventTimeRange}>{timeRange}</Text>
          {description && (
            <Text style={styles.eventDescription}>{description}</Text>
          )}
        </View>
        {displayAttendees.length > 0 && (
           <View style={styles.avatarGroup}>
              {displayAttendees.map((email, index) => (
                <View 
                  key={email} 
                  style={[
                    styles.avatarCircle, 
                    { 
                      backgroundColor: getAvatarColor(email), 
                      zIndex: displayAttendees.length - index,
                      marginLeft: index > 0 ? -12 : 0,
                    }
                  ]}
                >
                  <Text style={styles.avatarInitials}>{getInitials(email)}</Text>
                </View>
              ))}
              {extraCount > 0 && (
                <View style={[styles.avatarCircle, styles.extraCountCircle, { marginLeft: -12, zIndex: 0 }]}>
                  <Text style={styles.extraCountText}>+{extraCount}</Text>
                </View>
              )}
           </View>
        )}
      </View>
    </View>
  );
};

export default function CalendarTimelineScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [unifiedEvents, setUnifiedEvents] = useState<UnifiedEvent[]>([]);
  const [weekDays, setWeekDays] = useState<{ day: string; date: number; fullDate: Date }[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewedMonth, setViewedMonth] = useState(new Date());
  const [monthDays, setMonthDays] = useState<(Date | null)[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  // Animation values for calendar expansion
  const expandProgress = useSharedValue(0);
  const ANIMATION_DURATION = 500; // 500ms for slow, smooth animation

  // Get third-party calendar data from store
  const { connections, events: thirdPartyEvents, fetchEvents, fetchConnections } = useCalendarStore();

  useEffect(() => {
    requestCalendarPermission();
    generateWeekDays(selectedDate);
    // Fetch connections on mount
    fetchConnections();
  }, []);

  const requestCalendarPermission = async () => {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      if (status === 'granted') {
        setHasPermission(true);
        loadAllEvents(selectedDate);
      } else {
        setHasPermission(false);
        Alert.alert(
          'Calendar Permission Required',
          'Please enable calendar access in your device settings to view your schedule.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Open Settings', 
              onPress: () => {
                // On iOS, this will open the app's settings page
                if (Platform.OS === 'ios') {
                  Linking.openURL('app-settings:');
                }
              }
            }
          ]
        );
      }
    } catch (error) {
      console.log('Permission request error:', error);
      setHasPermission(false);
    }
  };

  useEffect(() => {
    if (hasPermission === true) {
      generateWeekDays(selectedDate);
      loadAllEvents(selectedDate);
    }
  }, [selectedDate, hasPermission, connections]);

  useEffect(() => {
    if (isExpanded) {
      generateMonthDays(viewedMonth);
    }
  }, [viewedMonth, isExpanded]);

  const generateWeekDays = (date: Date) => {
    const days = [];
    const current = new Date(date);
    const day = current.getDay();
    const diff = current.getDate() - day; // adjust when day is sunday
    const sunday = new Date(current.setDate(diff));

    for (let i = 0; i < 7; i++) {
        const d = new Date(sunday);
        d.setDate(sunday.getDate() + i);
        days.push({
            day: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
            date: d.getDate(),
            fullDate: d
        });
    }
    setWeekDays(days);
  };

  const generateMonthDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    // First day of the month
    const firstDay = new Date(year, month, 1);
    const startDayOfWeek = firstDay.getDay(); // 0 = Sunday
    
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();
    
    const days: (Date | null)[] = [];
    
    // Add empty slots for days before the first day of month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days in the month
    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(year, month, d));
    }
    
    setMonthDays(days);
  };

  const goToPreviousMonth = () => {
    const newMonth = new Date(viewedMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);
    setViewedMonth(newMonth);
  };

  const goToNextMonth = () => {
    const newMonth = new Date(viewedMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);
    setViewedMonth(newMonth);
  };

  const toggleExpanded = () => {
    if (!isExpanded) {
      // When opening, set viewedMonth to selectedDate's month
      setViewedMonth(new Date(selectedDate));
      // Animate to expanded
      expandProgress.value = withTiming(1, {
        duration: ANIMATION_DURATION,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1), // Smooth ease-out
      });
    } else {
      // Animate to collapsed
      expandProgress.value = withTiming(0, {
        duration: ANIMATION_DURATION,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
    }
    setIsExpanded(!isExpanded);
  };

  // Animated styles for week strip (when collapsed)
  const weekStripAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(expandProgress.value, [0, 0.5], [1, 0]),
      transform: [{ scale: interpolate(expandProgress.value, [0, 1], [1, 0.95]) }],
    };
  });

  // Animated styles for month grid (when expanded)
  const monthGridAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(expandProgress.value, [0.3, 1], [0, 1]),
      transform: [{ scale: interpolate(expandProgress.value, [0, 1], [0.98, 1]) }],
    };
  });

  // Animated style for chevron rotation
  const chevronAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${interpolate(expandProgress.value, [0, 1], [0, 180])}deg` }],
    };
  });

  const loadAllEvents = async (date: Date) => {
    setIsLoadingEvents(true);
    const allEvents: UnifiedEvent[] = [];

    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    // 1. Fetch device calendar events
    try {
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const calendarIds = calendars.map(c => c.id);
      
      if (calendarIds.length > 0) {
        const deviceEvents = await Calendar.getEventsAsync(calendarIds, startDate, endDate);
        
        // Convert to unified format
        deviceEvents.forEach(event => {
          // Extract attendee emails from device calendar event
          // Note: expo-calendar returns attendees but TypeScript types may not include them
          const eventWithAttendees = event as Calendar.Event & { attendees?: Array<{ email?: string; name?: string }> };
          const attendeeEmails = eventWithAttendees.attendees?.map(a => a.email).filter((e): e is string => !!e);
          
          allEvents.push({
            id: event.id,
            title: event.title || 'Untitled Event',
            startDate: new Date(event.startDate),
            endDate: new Date(event.endDate),
            notes: event.notes ?? undefined,
            location: event.location ?? undefined,
            provider: 'device',
            attendees: attendeeEmails,
          });
        });
      }
    } catch (e) {
      console.log('Error fetching device events:', e);
    }

    // 2. Fetch third-party calendar events (if connected)
    if (connections.length > 0) {
      try {
        // Fetch events from backend - this updates the store
        await fetchEvents(startDate.toISOString(), endDate.toISOString());
        
        // Get the updated events from the store directly
        const storeState = useCalendarStore.getState();
        const fetchedThirdPartyEvents = storeState.events;
        
        // Add third-party events that fall within the selected date
        fetchedThirdPartyEvents.forEach(event => {
          const eventStart = new Date(event.start);
          if (eventStart >= startDate && eventStart <= endDate) {
            allEvents.push({
              id: event.id,
              title: event.title,
              startDate: new Date(event.start),
              endDate: new Date(event.end),
              notes: event.description,
              location: event.location,
              provider: event.provider,
              attendees: event.attendees,
            });
          }
        });
      } catch (e) {
        console.log('Error fetching third-party events:', e);
      }
    }

    // Sort by start time
    allEvents.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    setUnifiedEvents(allEvents);
    setIsLoadingEvents(false);
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getDate() === d2.getDate() && 
           d1.getMonth() === d2.getMonth() && 
           d1.getFullYear() === d2.getFullYear();
  };

  const formatMonthYear = (date: Date) => {
      return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };
  
  const formatAmPm = (dateOrString: string | Date) => {
      const date = new Date(dateOrString);
      const hours = date.getHours();
      return hours >= 12 ? 'PM' : 'AM';
  };

  const formatTimeRange = (start: string | Date, end: string | Date) => {
      const s = new Date(start);
      const e = new Date(end);
      const startStr = s.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const endStr = e.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      return `${startStr} - ${endStr}`;
  };

  const goToPreviousWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 7);
    setSelectedDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 7);
    setSelectedDate(newDate);
  };

  // Swipe gestures for week navigation
  const swipeLeftGesture = Gesture.Fling()
    .direction(Directions.LEFT)
    .onEnd(() => {
      runOnJS(goToNextWeek)();
    });

  const swipeRightGesture = Gesture.Fling()
    .direction(Directions.RIGHT)
    .onEnd(() => {
      runOnJS(goToPreviousWeek)();
    });

  const weekSwipeGesture = Gesture.Simultaneous(swipeLeftGesture, swipeRightGesture);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Calendar</Text>
        <View style={{ width: 24 }} /> 
      </View>
        
        {/* Calendar Card Container */}
        <View style={styles.calendarCard}>
          {/* Month Selector with Navigation */}
          <View style={styles.monthSelectorRow}>
            {isExpanded ? (
              <TouchableOpacity onPress={goToPreviousMonth} style={styles.navArrow}>
                <ChevronLeft size={24} color="#111827" />
              </TouchableOpacity>
            ) : (
              <View style={styles.navArrow} />
            )}
            <TouchableOpacity style={styles.monthSelector} onPress={toggleExpanded}>
              <Text style={styles.monthText}>
                {isExpanded ? formatMonthYear(viewedMonth) : formatMonthYear(selectedDate)}
              </Text>
              {isExpanded ? (
                <ChevronUp size={20} color="#111827" />
              ) : (
                <ChevronDown size={20} color="#111827" />
              )}
            </TouchableOpacity>
            {isExpanded ? (
              <TouchableOpacity onPress={goToNextMonth} style={styles.navArrow}>
                <ChevronRight size={24} color="#111827" />
              </TouchableOpacity>
            ) : (
              <View style={styles.navArrow} />
            )}
          </View>

          {/* Calendar Views - Conditional with fade animations */}
          {isExpanded ? (
            <Animated.View 
              entering={FadeIn.duration(400)} 
              exiting={FadeOut.duration(300)}
            >
              {/* Weekday Header */}
              <View style={styles.weekdayHeader}>
                {WEEKDAY_LABELS.map((label, index) => (
                  <View key={index} style={styles.weekdayHeaderCell}>
                    <Text style={styles.weekdayHeaderText}>{label}</Text>
                  </View>
                ))}
              </View>
              {/* Month Grid */}
              <View style={styles.monthGrid}>
                {monthDays.map((day, index) => {
                  if (day === null) {
                    return <View key={`empty-${index}`} style={styles.monthDayCell} />;
                  }
                  const isSelected = isSameDay(day, selectedDate);
                  const isToday = isSameDay(day, new Date());
                  return (
                    <TouchableOpacity 
                      key={day.toISOString()} 
                      style={styles.monthDayCell}
                      onPress={() => {
                        setSelectedDate(day);
                        // Animate back to collapsed
                        expandProgress.value = withTiming(0, {
                          duration: ANIMATION_DURATION,
                          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
                        });
                        setIsExpanded(false);
                      }}
                    >
                      <View style={[
                        styles.monthDayCircle, 
                        isSelected && styles.selectedDateCircle,
                        isToday && !isSelected && styles.todayCircle
                      ]}>
                        <Text style={[
                          styles.monthDayText, 
                          isSelected && styles.selectedDateLabel,
                          isToday && !isSelected && styles.todayText
                        ]}>
                          {day.getDate()}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Animated.View>
          ) : (
            <Animated.View 
              entering={FadeIn.duration(400)} 
              exiting={FadeOut.duration(300)}
            >
              <GestureDetector gesture={weekSwipeGesture}>
                <View style={styles.weekStrip}>
                  {weekDays.map((item, index) => {
                      const isSelected = isSameDay(item.fullDate, selectedDate);
                      return (
                        <TouchableOpacity 
                          key={index} 
                          style={styles.dayColumn}
                          onPress={() => setSelectedDate(item.fullDate)}
                        >
                          <Text style={styles.dayLabel}>{item.day}</Text>
                          <View style={[styles.dateCircle, isSelected && styles.selectedDateCircle]}>
                            <Text style={[styles.dateLabel, isSelected && styles.selectedDateLabel]}>
                              {item.date}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                  })}
                </View>
              </GestureDetector>
            </Animated.View>
          )}
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Events Section Title */}
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Events</Text>
        </View>
        <View style={styles.eventCountPill}>
             <Text style={styles.eventCountText}>{unifiedEvents.length} Events</Text>
        </View>

        {/* Timeline */}
        <View style={styles.timelineContainer}>
            {isLoadingEvents ? (
                <View style={{ paddingHorizontal: 20, marginTop: 20, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#FFD700" />
                    <Text style={{ color: '#6B7280', marginTop: 8 }}>Loading events...</Text>
                </View>
            ) : unifiedEvents.length === 0 ? (
                <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
                    <Text style={{ color: '#6B7280' }}>No events for this day.</Text>
                </View>
            ) : (
                unifiedEvents.map((event: UnifiedEvent, index: number) => (
                    <View key={`${event.provider}-${event.id}`} style={styles.timeBlock}>
                        <View style={styles.timeColumn}>
                            <Text style={styles.timeText}>
                                {new Date(event.startDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }).slice(0, 5)}
                            </Text>
                            <Text style={styles.timeAmPm}>{formatAmPm(event.startDate)}</Text>
                        </View>
                        <View style={styles.eventColumn}>
                             <View style={styles.horizontalLine} />
                             <TimelineEvent 
                                title={event.title}
                                timeRange={formatTimeRange(event.startDate, event.endDate)}
                                description={event.notes ?? undefined}
                                provider={event.provider}
                                attendees={event.attendees}
                             />
                        </View>
                    </View>
                ))
            )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  scrollContent: {
    paddingHorizontal: 0, 
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16, // Rounded corners for the card
    paddingBottom: 16, // Bottom padding for the card content
    paddingTop: 8,
    elevation: 2,
    marginBottom: 24,
  },
  monthSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginTop: 12,
    marginBottom: 20,
  },
  navArrow: {
    padding: 8,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginRight: 8,
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16, // Adjusted slightly for card width
    marginBottom: 8, // Reduced since card has paddingBottom
  },
  dayColumn: {
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 13,
    color: '#9CA3AF', // Gray
    marginBottom: 8,
    fontWeight: '500',
  },
  dateCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6', // Very light border default
  },
  selectedDateCircle: {
    backgroundColor: '#FFD7100D', // Design shows white interior with yellow border? Or yellow fill?
    // Looking at image: White text on yellow? No, dark text on yellow outline? 
    // Image 13 is Yellow circle outline, white bg (or faint yellow bg), black text. 
    // Let's go with Yellow outline and white bg as per prompt description "yellow circle outline" or similar.
    // Actually zooming in on "13", the circle stroke is yellow.
    borderColor: '#FFD710',
    borderWidth: 0.5,
  },
  dateLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  selectedDateLabel: {
    color: '#111827', // Darker when selected ?
  },
  // New month grid styles
  weekdayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  weekdayHeaderCell: {
    width: 40,
    alignItems: 'center',
  },
  weekdayHeaderText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  monthDayCell: {
    width: '14.28%', // 100% / 7 days
    alignItems: 'center',
    marginBottom: 8,
  },
  monthDayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthDayText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  todayCircle: {
    backgroundColor: '#F3F4F6',
  },
  todayText: {
    color: '#111827',
    fontWeight: '600',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  eventCountPill: {
    backgroundColor: '#FFFFFF', // Or faint gray
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginLeft: 20,
    marginBottom: 20,
  },
  eventCountText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  timelineContainer: {
    marginTop: 10,
  },
  timeBlock: {
    flexDirection: 'row',
    marginBottom: 16,
    minHeight: 80,
  },
  timeColumn: {
    width: 60,
    alignItems: 'center',
    paddingTop: 0,
  },
  timeText: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  timeAmPm: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  eventColumn: {
    flex: 1,
    paddingRight: 20,
    position: 'relative',
  },
  horizontalLine: {
    position: 'absolute',
    top: 8, // Align with time text center approx
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#E9E9E9',
    zIndex: -1,
  },
  eventCardContainer: {
    marginTop: 20, // Push down below lines
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 0, // Design looks cleans, maybe shadow
    elevation: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  eventContent: {
    flex: 1,
    marginRight: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  eventTimeRange: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
    marginBottom: 4,
  },
  descriptionTitle: {
     fontSize: 14,
     fontWeight: '600',
     color: '#111827',
     marginBottom: 4,
  },
  descriptionText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  eventDescription: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  avatarGroup: {
    flexDirection: 'row',
  },
  avatarCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
  },
  avatarImage: {
      width: '100%',
      height: '100%',
  },
  eventTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  providerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  providerBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  avatarInitials: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  extraCountCircle: {
    backgroundColor: '#6B7280',
  },
  extraCountText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  calendarViewsContainer: {
    overflow: 'hidden',
  },
  weekStripContainer: {
    overflow: 'hidden',
  },
  monthGridContainer: {
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
