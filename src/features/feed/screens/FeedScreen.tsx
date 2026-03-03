import React from 'react';
import { View, StyleSheet, FlatList, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../shared/theme/colors';
import { dummyPosts } from '../data/dummyFeedData';
import { FeedHeader } from '../components/FeedHeader';
import { CreatePostCard } from '../components/CreatePostCard';
import { StoryHighlights } from '../components/StoryHighlights';
import { FeedPost } from '../components/FeedPost';

export const FeedScreen: React.FC = () => {
  const renderHeader = () => (
    <View>
      <CreatePostCard />
      <StoryHighlights />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.white} barStyle="dark-content" />
      <FeedHeader />
      <FlatList
        data={dummyPosts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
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
    backgroundColor: Colors.white, 
  },
  listContent: {
    paddingBottom: 20,
  },
});
