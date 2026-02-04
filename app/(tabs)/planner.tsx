import { BottomNav } from '@/components/BottomNav';
import { useRouter } from 'expo-router';
import { 
  ArrowLeft, 
  Calendar, 
  CheckCircle2, 
  ChevronRight, 
  Clock, 
  Mail, 
  MapPin, 
  MoreVertical, 
  Phone, 
  Plus,
  Users,
  Utensils,
  Camera,
  Music,
  Flower2,
  Truck
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

// Timeline Event Component
const TimelineEvent = ({ 
  time, 
  title, 
  description,
  icon: Icon,
  completed = false
}: { 
  time: string; 
  title: string; 
  description: string;
  icon: any;
  completed?: boolean;
}) => (
  <View style={styles.timelineItem}>
    <View style={styles.timelineLeft}>
      <Text style={styles.timelineTime}>{time}</Text>
      <View style={[styles.timelineDot, completed && styles.timelineDotCompleted]} />
      <View style={styles.timelineLine} />
    </View>
    <View style={[styles.timelineCard, completed && styles.timelineCardCompleted]}>
      <View style={styles.timelineHeader}>
        <View style={[styles.timelineIcon, completed && styles.timelineIconCompleted]}>
          <Icon size={16} color={completed ? '#FFFFFF' : '#78716C'} />
        </View>
        <Text style={[styles.timelineTitle, completed && styles.timelineTitleCompleted]}>
          {title}
        </Text>
      </View>
      <Text style={styles.timelineDescription}>{description}</Text>
      {completed && (
        <View style={styles.completedBadge}>
          <CheckCircle2 size={14} color="#65A30D" />
          <Text style={styles.completedText}>Completed</Text>
        </View>
      )}
    </View>
  </View>
);

// Vendor Task Item
const VendorTask = ({ 
  vendor, 
  task, 
  time,
  completed,
  onToggle
}: { 
  vendor: string; 
  task: string; 
  time: string;
  completed: boolean;
  onToggle: () => void;
}) => (
  <TouchableOpacity 
    style={[styles.vendorTask, completed && styles.vendorTaskCompleted]}
    onPress={onToggle}
  >
    <View style={[styles.checkbox, completed && styles.checkboxChecked]}>
      {completed && <CheckCircle2 size={16} color="#FFFFFF" />}
    </View>
    <View style={styles.vendorTaskContent}>
      <Text style={[styles.vendorTaskVendor, completed && styles.vendorTaskTextCompleted]}>
        {vendor}
      </Text>
      <Text style={[styles.vendorTaskText, completed && styles.vendorTaskTextCompleted]}>
        {task}
      </Text>
    </View>
    <Text style={styles.vendorTaskTime}>{time}</Text>
  </TouchableOpacity>
);

// Guest RSVP Card
const GuestRSVPCard = ({ 
  name, 
  status,
  count
}: { 
  name: string; 
  status: 'confirmed' | 'pending' | 'declined';
  count: number;
}) => {
  const statusColors = {
    confirmed: { bg: '#D1FAE5', text: '#059669' },
    pending: { bg: '#FEF3C7', text: '#D97706' },
    declined: { bg: '#FEE2E2', text: '#DC2626' }
  };
  
  const colors = statusColors[status];
  
  return (
    <View style={styles.guestCard}>
      <View style={styles.guestAvatar}>
        <Text style={styles.guestInitial}>{name.charAt(0)}</Text>
      </View>
      <View style={styles.guestInfo}>
        <Text style={styles.guestName}>{name}</Text>
        <Text style={styles.guestCount}>+{count} guests</Text>
      </View>
      <View style={[styles.guestStatus, { backgroundColor: colors.bg }]}>
        <Text style={[styles.guestStatusText, { color: colors.text }]}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Text>
      </View>
    </View>
  );
};

// Quick Stats Card
const PlannerStat = ({ value, label, icon: Icon }: { value: string; label: string; icon: any }) => (
  <View style={styles.plannerStat}>
    <View style={styles.plannerStatIcon}>
      <Icon size={20} color="#1C1917" />
    </View>
    <Text style={styles.plannerStatValue}>{value}</Text>
    <Text style={styles.plannerStatLabel}>{label}</Text>
  </View>
);

export default function PlannerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'timeline' | 'guests' | 'vendors'>('timeline');
  
  // Task completion state
  const [tasks, setTasks] = useState([
    { id: 1, vendor: 'Elena Photography', task: 'Arrive & setup equipment', time: '9:00 AM', completed: true },
    { id: 2, vendor: 'Marcus Catering', task: 'Food delivery & prep', time: '10:00 AM', completed: false },
    { id: 3, vendor: 'Sarah Florist', task: 'Decorate venue', time: '9:30 AM', completed: true },
    { id: 4, vendor: 'James DJ', task: 'Sound check', time: '11:00 AM', completed: false },
    { id: 5, vendor: 'Elite Rentals', task: 'Chair & table delivery', time: '8:00 AM', completed: false },
  ]);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#1C1917" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Event Planner</Text>
            <Text style={styles.headerSubtitle}>Corporate Gala 2025</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.moreBtn}>
          <MoreVertical size={24} color="#1C1917" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Stats */}
        <Animated.View 
          entering={FadeInDown.delay(100).duration(400)}
          style={styles.statsRow}
        >
          <PlannerStat value="3" label="Days Left" icon={Calendar} />
          <PlannerStat value="85" label="Guests" icon={Users} />
          <PlannerStat value={`${completedCount}/${tasks.length}`} label="Tasks Done" icon={CheckCircle2} />
        </Animated.View>

        {/* Tab Navigation */}
        <Animated.View 
          entering={FadeInDown.delay(200).duration(400)}
          style={styles.tabContainer}
        >
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'timeline' && styles.tabActive]}
            onPress={() => setActiveTab('timeline')}
          >
            <Clock size={18} color={activeTab === 'timeline' ? '#1C1917' : '#78716C'} />
            <Text style={[styles.tabText, activeTab === 'timeline' && styles.tabTextActive]}>
              Timeline
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'guests' && styles.tabActive]}
            onPress={() => setActiveTab('guests')}
          >
            <Users size={18} color={activeTab === 'guests' ? '#1C1917' : '#78716C'} />
            <Text style={[styles.tabText, activeTab === 'guests' && styles.tabTextActive]}>
              Guests
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'vendors' && styles.tabActive]}
            onPress={() => setActiveTab('vendors')}
          >
            <Utensils size={18} color={activeTab === 'vendors' ? '#1C1917' : '#78716C'} />
            <Text style={[styles.tabText, activeTab === 'vendors' && styles.tabTextActive]}>
              Vendors
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Content Based on Active Tab */}
        {activeTab === 'timeline' && (
          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Event Day Timeline</Text>
              <Text style={styles.sectionDate}>March 15, 2025</Text>
            </View>
            
            <View style={styles.timelineContainer}>
              <TimelineEvent 
                time="8:00 AM"
                title="Vendor Setup Begins"
                description="Rental company delivers chairs and tables. Setup team begins venue preparation."
                icon={Truck}
              />
              <TimelineEvent 
                time="9:00 AM"
                title="Photography & Florals"
                description="Photographer arrives for setup. Florist begins decorating the venue."
                icon={Camera}
                completed
              />
              <TimelineEvent 
                time="11:00 AM"
                title="Catering Prep"
                description="Food delivery and kitchen setup. DJ sound check."
                icon={Utensils}
              />
              <TimelineEvent 
                time="12:00 PM"
                title="Guest Arrival"
                description="Doors open. Welcome drinks served. Background music begins."
                icon={Users}
              />
              <TimelineEvent 
                time="1:00 PM"
                title="Lunch Service"
                description="Main course served. Speeches and presentations."
                icon={Utensils}
              />
              <TimelineEvent 
                time="3:00 PM"
                title="Networking & Entertainment"
                description="Open bar. DJ entertainment. Photo booth opens."
                icon={Music}
              />
              <TimelineEvent 
                time="5:00 PM"
                title="Event Conclusion"
                description="Thank you speeches. Guest departure begins."
                icon={CheckCircle2}
              />
            </View>
          </Animated.View>
        )}

        {activeTab === 'guests' && (
          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Guest List</Text>
              <View style={styles.guestStats}>
                <Text style={styles.guestStatText}>85 confirmed</Text>
                <Text style={styles.guestStatDivider}>•</Text>
                <Text style={styles.guestStatTextPending}>12 pending</Text>
              </View>
            </View>
            
            <View style={styles.guestsContainer}>
              <GuestRSVPCard name="Sarah Johnson" status="confirmed" count={2} />
              <GuestRSVPCard name="Michael Chen" status="confirmed" count={1} />
              <GuestRSVPCard name="Emily Rodriguez" status="pending" count={2} />
              <GuestRSVPCard name="David Park" status="confirmed" count={3} />
              <GuestRSVPCard name="Jessica Taylor" status="declined" count={0} />
              <GuestRSVPCard name="Robert Williams" status="confirmed" count={1} />
              <GuestRSVPCard name="Amanda Brown" status="pending" count={2} />
            </View>
            
            <TouchableOpacity style={styles.addGuestBtn}>
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.addGuestText}>Add Guest</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {activeTab === 'vendors' && (
          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Vendor Checklist</Text>
              <Text style={styles.tasksProgress}>{completedCount} of {tasks.length} completed</Text>
            </View>
            
            <View style={styles.tasksContainer}>
              {tasks.map((task, index) => (
                <Animated.View key={task.id} entering={FadeInRight.delay(400 + index * 100).duration(400)}>
                  <VendorTask 
                    vendor={task.vendor}
                    task={task.task}
                    time={task.time}
                    completed={task.completed}
                    onToggle={() => toggleTask(task.id)}
                  />
                </Animated.View>
              ))}
            </View>
            
            {/* Contact Vendors Section */}
            <View style={styles.contactSection}>
              <Text style={styles.contactTitle}>Quick Contact</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <TouchableOpacity style={styles.contactChip}>
                  <Phone size={16} color="#1C1917" />
                  <Text style={styles.contactChipText}>Call All</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.contactChip}>
                  <Mail size={16} color="#1C1917" />
                  <Text style={styles.contactChipText}>Message</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.contactChip}>
                  <CheckCircle2 size={16} color="#1C1917" />
                  <Text style={styles.contactChipText}>Confirm All</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* Bottom Navigation is handled by _layout.tsx */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E5E4',
    backgroundColor: '#FFFFFF',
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
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
    marginTop: 2,
  },
  moreBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  plannerStat: {
    alignItems: 'center',
    gap: 8,
  },
  plannerStatIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#F5F5F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plannerStatValue: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
  },
  plannerStatLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 100,
    backgroundColor: '#F5F5F4',
  },
  tabActive: {
    backgroundColor: '#1C1917',
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#78716C',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    letterSpacing: -0.3,
  },
  sectionDate: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#78716C',
  },
  // Timeline Styles
  timelineContainer: {
    paddingHorizontal: 24,
    paddingLeft: 40,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineLeft: {
    width: 60,
    alignItems: 'flex-end',
    marginRight: 16,
    position: 'relative',
  },
  timelineTime: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#78716C',
    marginBottom: 8,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E7E5E4',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  timelineDotCompleted: {
    backgroundColor: '#65A30D',
  },
  timelineLine: {
    position: 'absolute',
    top: 34,
    right: 5,
    width: 2,
    height: '100%',
    backgroundColor: '#E7E5E4',
  },
  timelineCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    marginBottom: 8,
  },
  timelineCardCompleted: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F5F5F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineIconCompleted: {
    backgroundColor: '#65A30D',
  },
  timelineTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
  },
  timelineTitleCompleted: {
    color: '#166534',
  },
  timelineDescription: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
    lineHeight: 20,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  completedText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#65A30D',
  },
  // Vendor Task Styles
  tasksContainer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  vendorTask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  vendorTaskCompleted: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
    opacity: 0.8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#65A30D',
    borderColor: '#65A30D',
  },
  vendorTaskContent: {
    flex: 1,
  },
  vendorTaskVendor: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
    marginBottom: 2,
  },
  vendorTaskText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  vendorTaskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  vendorTaskTime: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: '#9CA3AF',
  },
  tasksProgress: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#65A30D',
  },
  contactSection: {
    marginTop: 24,
    paddingHorizontal: 24,
  },
  contactTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
    marginBottom: 12,
  },
  contactChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F5F5F4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    marginRight: 10,
  },
  contactChipText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#1C1917',
  },
  // Guest Styles
  guestsContainer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  guestStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  guestStatText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#059669',
  },
  guestStatDivider: {
    fontSize: 14,
    color: '#D1D5DB',
  },
  guestStatTextPending: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#D97706',
  },
  guestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  guestAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestInitial: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#7C3AED',
  },
  guestInfo: {
    flex: 1,
  },
  guestName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
  guestCount: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
    marginTop: 2,
  },
  guestStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
  },
  guestStatusText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  addGuestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1C1917',
    marginHorizontal: 24,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 100,
  },
  addGuestText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
  },
});
