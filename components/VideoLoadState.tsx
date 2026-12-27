/**
 * Covers a feed video while it loads (spinner over the thumbnail, if there is one)
 * or after it fails (a "try again" card), so the user never sees a plain black screen.
 * Used by the web feed (WebVideoFeed) and the native feed (VideoItem).
 */
import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { space } from '../theme/spacing';

type Props = {
  status: 'loading' | 'error';
  thumbnailUrl?: string | null;
  onRetry: () => void;
};

export default function VideoLoadState({ status, thumbnailUrl, onRetry }: Props) {
  return (
    <View style={styles.container} pointerEvents={status === 'loading' ? 'none' : 'auto'}>
      {!!thumbnailUrl && (
        <Image source={{ uri: thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      )}
      <View style={[StyleSheet.absoluteFill, styles.dim]} />

      {status === 'loading' ? (
        <ActivityIndicator size="large" color="#fff" />
      ) : (
        <View style={styles.card}>
          <Ionicons name="videocam-off-outline" size={40} color="#fff" />
          <Text style={styles.title}>הסרטון לא נטען</Text>
          <Text style={styles.subtitle}>כנראה בעיה בחיבור. אפשר לנסות שוב.</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
            <Ionicons name="refresh-outline" size={18} color="#000" />
            <Text style={styles.retryText}>נסו שוב</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    // Sit above the caption/creator block at the bottom of the video
    paddingBottom: 160,
    backgroundColor: '#000',
  },
  dim: {
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  card: {
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.xl,
    paddingVertical: space.xl,
    marginHorizontal: space.xl,
    borderRadius: 16,
    backgroundColor: 'rgba(20,20,20,0.85)',
  },
  title: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.sm,
    backgroundColor: '#00D5FF',
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
    borderRadius: 24,
  },
  retryText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '700',
  },
});
