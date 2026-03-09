import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Avatar } from '../../../shared/components/Avatar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const RECENT_SEARCHES = [
  { id: '1', title: 'Weab Chan ツ', subtext: '5 new', type: 'page', image: 'https://i.pravatar.cc/150?u=weab' },
  { id: '2', title: 'Royal Desert Palm Hotel', subtext: '9+ new', type: 'page', image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500&q=80' },
  { id: '3', title: 'RAHIM YAR KHAN JOBS', subtext: '9+ new', type: 'group', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500&q=80' },
  { id: '4', title: 'NCBA&E Rahim Yar Khan Campus', subtext: '7 new', type: 'page', image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=500&q=80' },
  { id: '5', title: '柔柔有點甜', subtext: '4 new', type: 'page', image: 'https://i.pravatar.cc/150?u=girl' },
  { id: '6', title: 'Fahad Iqbal', subtext: '', type: 'user', image: 'https://i.pravatar.cc/150?u=fahad' },
  { id: '7', title: '#wts', subtext: '', type: 'history', image: null },
  { id: '8', title: 'Abdullah Nasim', subtext: '74 mutual friends', type: 'user', image: 'https://i.pravatar.cc/150?u=abdullah' },
  { id: '9', title: 'prepared development', subtext: '', type: 'history', image: null },
  { id: '10', title: 'Saad Shaikh', subtext: 'Friend', type: 'user', image: 'https://i.pravatar.cc/150?u=saad' },
];

const SUGGESTIONS = [
  { id: 's1', name: 'Saad Shaikh', mutuals: '12 mutual friends', image: 'https://i.pravatar.cc/400?u=saad' },
  { id: 's2', name: 'Hamza Malik', mutuals: '5 mutual friends', image: 'https://i.pravatar.cc/400?u=hamza' },
  { id: 's3', name: 'Zainab Bibi', mutuals: '25 mutual friends', image: 'https://i.pravatar.cc/400?u=zainab' },
];

export const SearchScreen: React.FC<any> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const [searchText, setSearchText] = useState('');

  const renderRecentItem = ({ item }: { item: typeof RECENT_SEARCHES[0] }) => (
    <TouchableOpacity style={styles.recentItem}>
      <View style={styles.recentLeft}>
        {item.image ? (
          <Avatar uri={item.image} size={44} style={styles.recentAvatar} />
        ) : (
          <View style={[styles.historyIconCircle, { backgroundColor: colors.divider }]}>
             <Icon name="time-outline" size={scale(22)} color={colors.textTitle} />
          </View>
        )}
        <View style={styles.recentTextContainer}>
          <Text style={[styles.recentTitle, { color: colors.textTitle }]}>{item.title}</Text>
          {item.subtext ? (
             <View style={styles.subtextRow}>
                {item.subtext.includes('new') && <View style={[styles.blueDot, { backgroundColor: colors.primary }]} />}
                <Text style={[styles.recentSubtext, { color: colors.textSecondary }]}>{item.subtext}</Text>
             </View>
          ) : null}
        </View>
      </View>
      <TouchableOpacity style={styles.moreBtn}>
        <Icon name="ellipsis-horizontal" size={scale(20)} color={colors.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderSuggestionCard = ({ item }: { item: typeof SUGGESTIONS[0] }) => (
    <View style={[styles.suggestionCard, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
       <Image source={{ uri: item.image }} style={styles.suggestionImage} />
       <TouchableOpacity style={styles.closeBtn}>
          <Icon name="close" size={scale(18)} color="#fff" />
       </TouchableOpacity>
       <View style={styles.suggestionInfo}>
          <Text style={[styles.suggestionName, { color: colors.textTitle }]} numberOfLines={1}>{item.name}</Text>
          <Text style={[styles.suggestionMutuals, { color: colors.textSecondary }]} numberOfLines={1}>{item.mutuals}</Text>
          <TouchableOpacity style={[styles.addFriendBtn, { backgroundColor: colors.primary }]}>
             <Text style={styles.addFriendText}>Add Friend</Text>
          </TouchableOpacity>
       </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar 
        backgroundColor={colors.surface} 
        barStyle={isDark ? 'light-content' : 'dark-content'}
        translucent={false}
      />
      {/* Search Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={scale(24)} color={colors.textTitle} />
        </TouchableOpacity>
        <View style={[styles.searchInputContainer, { backgroundColor: colors.inputBackground }]}>
          <Icon name="search" size={scale(18)} color={colors.inputPlaceholder} style={styles.searchIcon} />
          <TextInput
            placeholder="Search with Meta AI"
            placeholderTextColor={colors.inputPlaceholder}
            style={[styles.searchInput, { color: colors.inputText }]}
            value={searchText}
            onChangeText={setSearchText}
            autoFocus
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Recent Section */}
        <View style={[styles.sectionHeader, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.textTitle }]}>Recent</Text>
          <TouchableOpacity>
            <Text style={{ color: colors.primary, fontWeight: '600' }}>See all</Text>
          </TouchableOpacity>
        </View>
        <View style={{ backgroundColor: colors.surface }}>
           {RECENT_SEARCHES.map((item) => (
             <React.Fragment key={item.id}>
               {renderRecentItem({ item })}
             </React.Fragment>
           ))}
        </View>

        {/* Suggestions Section */}
        <View style={[styles.sectionHeader, { backgroundColor: colors.surface, marginTop: verticalScale(10) }]}>
          <Text style={[styles.sectionTitle, { color: colors.textTitle }]}>People you may know</Text>
          <TouchableOpacity>
            <Text style={{ color: colors.primary, fontWeight: '600' }}>See all</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.suggestionsContainer, { backgroundColor: colors.surface }]}>
           <FlatList
             horizontal
             data={SUGGESTIONS}
             keyExtractor={(item) => item.id}
             renderItem={renderSuggestionCard}
             showsHorizontalScrollIndicator={false}
             contentContainerStyle={styles.suggestionsList}
           />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  backBtn: {
    padding: scale(8),
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(40),
    borderRadius: scale(20),
    paddingHorizontal: scale(15),
    marginLeft: scale(5),
  },
  searchIcon: {
    marginRight: scale(8),
  },
  searchInput: {
    flex: 1,
    fontSize: scale(16),
    padding: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(12),
  },
  sectionTitle: {
    fontSize: scale(17),
    fontWeight: 'bold',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(10),
  },
  recentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  recentAvatar: {
    marginRight: scale(12),
  },
  historyIconCircle: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  recentTextContainer: {
    flex: 1,
  },
  recentTitle: {
    fontSize: scale(16),
    fontWeight: '600',
  },
  subtextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  blueDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    marginRight: scale(6),
  },
  recentSubtext: {
    fontSize: scale(13),
  },
  moreBtn: {
    padding: scale(5),
  },
  suggestionsContainer: {
    paddingBottom: verticalScale(20),
  },
  suggestionsList: {
    paddingHorizontal: scale(15),
  },
  suggestionCard: {
    width: SCREEN_WIDTH * 0.44,
    borderRadius: scale(10),
    marginRight: scale(10),
    borderWidth: 1,
    overflow: 'hidden',
  },
  suggestionImage: {
    width: '100%',
    height: verticalScale(160),
  },
  closeBtn: {
    position: 'absolute',
    top: scale(8),
    right: scale(8),
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: scale(12),
    width: scale(24),
    height: scale(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestionInfo: {
    padding: scale(10),
    alignItems: 'center',
  },
  suggestionName: {
    fontSize: scale(15),
    fontWeight: 'bold',
    marginBottom: verticalScale(2),
  },
  suggestionMutuals: {
    fontSize: scale(12),
    marginBottom: verticalScale(10),
  },
  addFriendBtn: {
    width: '100%',
    paddingVertical: verticalScale(8),
    borderRadius: scale(6),
    alignItems: 'center',
  },
  addFriendText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: scale(14),
  },
});
