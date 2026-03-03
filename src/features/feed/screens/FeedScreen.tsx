import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, StatusBar, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../shared/theme/colors';
import { feedService } from '../../../shared/services/FeedService';
import { FeedHeader } from '../components/FeedHeader';
import { CreatePostCard } from '../components/CreatePostCard';
import { StoryHighlights } from '../components/StoryHighlights';
import { FeedPost } from '../components/FeedPost';
import { FeedPost as FeedPostType } from '../models/FeedModels';

import Icon from 'react-native-vector-icons/Ionicons';
import { scale } from '../../../shared/utils/scaling';

export const FeedScreen: React.FC = () => {
  const [posts, setPosts] = useState<FeedPostType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = feedService.subscribeToFeed((newPosts) => {
      setPosts(newPosts);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const renderHeader = () => (
    <View>
      <CreatePostCard />
      <StoryHighlights />
    </View>
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.facebook} />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Icon name="newspaper-outline" size={scale(60)} color="#8a8d91" />
        </View>
        <Text style={styles.emptyTitle}>No Posts Available</Text>
        <Text style={styles.emptySubtitle}>
          When your friends or people you follow post, you'll see them here.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.white} barStyle="dark-content" />
      <FeedHeader />
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={({ item }) => <FeedPost post={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ebedf0', // Facebook light gray background
  },
  listContent: {
    paddingBottom: 20,
  },
  loadingContainer: {
    paddingVertical: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    marginTop: 60,
  },
  emptyIconContainer: {
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: scale(18),
    fontWeight: '700',
    color: '#050505',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: scale(14),
    color: '#65676b',
    textAlign: 'center',
    lineHeight: 20,
  },
});
