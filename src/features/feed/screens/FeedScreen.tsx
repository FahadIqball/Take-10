import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography } from '../../../shared/components/Typography';
import { feedService } from '../../../shared/services/FeedService';
import { FeedHeader } from '../components/FeedHeader';
import { CreatePostCard } from '../components/CreatePostCard';
import { StoryHighlights } from '../components/StoryHighlights';
import { FeedPost } from '../components/FeedPost';
import { FeedPost as FeedPostType } from '../models/FeedModels';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale } from '../../../shared/utils/scaling';
import { useTheme } from '../../../shared/theme/ThemeProvider';

export const FeedScreen: React.FC = () => {
  const { colors } = useTheme();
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
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Icon name="newspaper-outline" size={scale(60)} color={colors.textSecondary} />
        </View>
        <Typography variant="h3" color={colors.textTitle} style={styles.emptyTitle}>No Posts Available</Typography>
        <Typography variant="body2" color={colors.textSecondary} style={styles.emptySubtitle}>
          When your friends or people you follow post, you'll see them here.
        </Typography>
      </View>
    );
  };

  const renderItem = React.useCallback(
    ({ item }: { item: FeedPostType }) => <FeedPost post={item} />,
    []
  );

  const keyExtractor = React.useCallback((item: FeedPostType) => item.id, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FeedHeader />
      <FlatList
        data={posts}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={10}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    marginBottom: 8,
  },
  emptySubtitle: {
    textAlign: 'center',
    lineHeight: 20,
  },
});
