import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { StoryCard } from './StoryCard';
import { stories } from '../data/dummyFeedData';

export const StoryHighlights: React.FC = () => {
  return (
    <View style={styles.container}>
      <FlatList
        data={stories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <StoryCard story={item} isCreate={index === 0} />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(12),
    backgroundColor: '#FFFFFF',
    marginBottom: verticalScale(8),
  },
  listContent: {
    paddingHorizontal: scale(15),
  },
});
