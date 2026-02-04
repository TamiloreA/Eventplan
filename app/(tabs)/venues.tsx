import { useRouter } from 'expo-router';
import { ArrowLeft, Box, ChevronRight, Heart, MapPin, Search, SlidersHorizontal, Users } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Filter Chip Component
const FilterChip = ({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) => (
  <TouchableOpacity 
    style={[styles.filterChip, active && styles.filterChipActive]} 
    onPress={onPress}
  >
    <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
  </TouchableOpacity>
);

// Venue Card - Editorial Style
const VenueCard = ({ 
  name, 
  location, 
  image, 
  capacity, 
  price,
  rating,
  isFavorite,
  onFavoritePress,
  on3DPress
}: { 
  name: string; 
  location: string; 
  image: string; 
  capacity: string;
  price: string;
  rating: number;
  isFavorite: boolean;
  onFavoritePress: () => void;
  on3DPress: () => void;
}) => (
  <TouchableOpacity style={styles.venueCard}>
    <View style={styles.venueImageContainer}>
      <Image source={{ uri: image }} style={styles.venueImage} />
      <TouchableOpacity style={styles.favoriteBtn} onPress={onFavoritePress}>
        <Heart size={20} color={isFavorite ? '#EF4444' : '#FFFFFF'} fill={isFavorite ? '#EF4444' : 'transparent'} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.view3DBtn} onPress={on3DPress}>
        <Box size={16} color="#1C1917" />
        <Text style={styles.view3DText}>3D View</Text>
      </TouchableOpacity>
    </View>
    
    <View style={styles.venueInfo}>
      <View style={styles.venueHeader}>
        <Text style={styles.venueName}>{name}</Text>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>★ {rating}</Text>
        </View>
      </View>
      
      <View style={styles.venueMeta}>
        <View style={styles.metaItem}>
          <MapPin size={14} color="#78716C" />
          <Text style={styles.metaText}>{location}</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={14} color="#78716C" />
          <Text style={styles.metaText}>Up to {capacity}</Text>
        </View>
      </View>
      
      <View style={styles.venueFooter}>
        <Text style={styles.venuePrice}>{price}</Text>
        <View style={styles.arrowBtn}>
          <ChevronRight size={20} color="#78716C" />
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

// Featured Venue Card (Large)
const FeaturedVenueCard = ({ 
  name, 
  location, 
  image, 
  tag 
}: { 
  name: string; 
  location: string; 
  image: string; 
  tag: string;
}) => (
  <TouchableOpacity style={styles.featuredVenueCard}>
    <Image source={{ uri: image }} style={styles.featuredVenueImage} />
    <View style={styles.featuredVenueOverlay}>
      <View style={styles.featuredTag}>
        <Text style={styles.featuredTagText}>{tag}</Text>
      </View>
      <View style={styles.featuredVenueInfo}>
        <Text style={styles.featuredVenueName}>{name}</Text>
        <View style={styles.featuredLocation}>
          <MapPin size={14} color="#D1D5DB" />
          <Text style={styles.featuredLocationText}>{location}</Text>
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

export default function VenuesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [favorites, setFavorites] = useState<number[]>([]);

  // Warm color palette
  const bgColor = '#FAFAF9';
  const textDark = '#1C1917';
  const textMuted = '#78716C';

  const filters = ['All', 'Wedding', 'Corporate', 'Party', 'Outdoor', 'Luxury'];

  const venues = [
    {
      id: 1,
      name: 'Grand Plaza Hotel',
      location: 'New York, NY',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
      capacity: '500 guests',
      price: '$8,000',
      rating: 4.9,
    },
    {
      id: 2,
      name: 'Skyline Gardens',
      location: 'Los Angeles, CA',
      image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&h=600&fit=crop',
      capacity: '300 guests',
      price: '$5,500',
      rating: 4.8,
    },
    {
      id: 3,
      name: 'Ocean View Resort',
      location: 'Miami, FL',
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&h=600&fit=crop',
      capacity: '250 guests',
      price: '$6,200',
      rating: 4.7,
    },
    {
      id: 4,
      name: 'The Glass House',
      location: 'Chicago, IL',
      image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop',
      capacity: '150 guests',
      price: '$4,800',
      rating: 4.9,
    },
    {
      id: 5,
      name: 'Mountain Retreat',
      location: 'Denver, CO',
      image: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800&h=600&fit=crop',
      capacity: '200 guests',
      price: '$3,500',
      rating: 4.6,
    },
  ];

  const toggleFavorite = (id: number) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(fav => fav !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={24} color={textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Venues</Text>
        <TouchableOpacity style={styles.filterBtn}>
          <SlidersHorizontal size={22} color={textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <Animated.View 
          entering={FadeInDown.delay(100).duration(400)}
          style={styles.searchContainer}
        >
          <View style={styles.searchBar}>
            <Search size={20} color="#A8A29E" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search venues..."
              placeholderTextColor="#A8A29E"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearBtn}>×</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Filter Chips */}
        <Animated.View 
          entering={FadeInDown.delay(200).duration(400)}
          style={styles.filtersContainer}
        >
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {filters.map((filter, index) => (
              <FilterChip 
                key={filter}
                label={filter}
                active={activeFilter === filter}
                onPress={() => setActiveFilter(filter)}
              />
            ))}
          </ScrollView>
        </Animated.View>

        {/* Featured Venue */}
        <Animated.View 
          entering={FadeInDown.delay(300).duration(500)}
          style={styles.section}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <FeaturedVenueCard 
            name="Grand Plaza Hotel"
            location="New York, NY"
            image="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop"
            tag="Editor's Pick"
          />
        </Animated.View>

        {/* All Venues */}
        <Animated.View 
          entering={FadeInDown.delay(400).duration(500)}
          style={styles.section}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All Venues</Text>
            <Text style={styles.resultCount}>{venues.length} results</Text>
          </View>
          
          <View style={styles.venuesList}>
            {venues.map((venue, index) => (
              <Animated.View key={venue.id} entering={FadeInRight.delay(500 + index * 100).duration(400)}>
                <VenueCard 
                  name={venue.name}
                  location={venue.location}
                  image={venue.image}
                  capacity={venue.capacity}
                  price={venue.price}
                  rating={venue.rating}
                  isFavorite={favorites.includes(venue.id)}
                  onFavoritePress={() => toggleFavorite(venue.id)}
                  on3DPress={() => router.push('/(tabs)/studio-3d')}
                />
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E5E4',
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
  filterBtn: {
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
  searchContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: '#1C1917',
    paddingVertical: 0,
  },
  clearBtn: {
    fontSize: 20,
    color: '#A8A29E',
    fontWeight: '300',
  },
  filtersContainer: {
    marginBottom: 24,
  },
  filtersScroll: {
    paddingHorizontal: 24,
    gap: 10,
  },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  filterChipActive: {
    backgroundColor: '#1C1917',
    borderColor: '#1C1917',
  },
  filterChipText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#78716C',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#78716C',
  },
  resultCount: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#A8A29E',
  },
  featuredVenueCard: {
    width: width - 48,
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  featuredVenueImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  featuredVenueOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'space-between',
    padding: 20,
  },
  featuredTag: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    alignSelf: 'flex-start',
  },
  featuredTagText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
  featuredVenueInfo: {
    gap: 6,
  },
  featuredVenueName: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  featuredLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featuredLocationText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#D1D5DB',
  },
  venuesList: {
    gap: 16,
  },
  venueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  venueImageContainer: {
    position: 'relative',
    height: 200,
  },
  venueImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  favoriteBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  view3DBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
  },
  view3DText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
  venueInfo: {
    padding: 16,
  },
  venueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  venueName: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    flex: 1,
    marginRight: 8,
  },
  ratingBadge: {
    backgroundColor: '#F5F5F4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
  venueMeta: {
    gap: 6,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  venueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
  },
  venuePrice: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
  },
  arrowBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
