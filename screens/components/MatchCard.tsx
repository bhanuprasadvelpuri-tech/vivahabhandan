import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { MatchProfile } from '../../utils/firebase/matchmaking';

interface MatchCardProps {
  match: MatchProfile;
  onPress: (match: MatchProfile) => void;
  getLocationLabel: (match: MatchProfile) => string;
  getMatchScoreLabel: (score?: number) => string;
}

const MatchCard = memo(({ match, onPress, getLocationLabel, getMatchScoreLabel }: MatchCardProps) => {
  return (
    <TouchableOpacity
      style={styles.matchCard}
      onPress={() => onPress(match)}
      activeOpacity={0.7}
    >
      {/* Profile Photo */}
      <View style={styles.photoContainer}>
        {match.photos && match.photos.length > 0 ? (
          <Image
            source={{ uri: match.photos[0] }}
            style={styles.profilePhoto}
            resizeMode="cover"
            defaultSource={require('../../assets/placeholder.png')}
          />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>
              {match.name?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>
        )}
        {match.matchScore && (
          <View style={styles.matchScoreBadge}>
            <Text style={styles.matchScoreText}>{getMatchScoreLabel(match.matchScore)}</Text>
          </View>
        )}
      </View>

      {/* Match Info */}
      <View style={styles.matchInfo}>
        <Text style={styles.matchName}>{match.name || 'Unknown'}</Text>
        <View style={styles.matchDetails}>
          {match.age && (
            <Text style={styles.matchDetail}>{match.age} years</Text>
          )}
          {match.gender && (
            <Text style={styles.matchDetail}> • {match.gender}</Text>
          )}
        </View>
        <Text style={styles.matchLocation}>{getLocationLabel(match)}</Text>
        {match.bio && (
          <Text style={styles.matchBio} numberOfLines={2}>
            {match.bio}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});

MatchCard.displayName = 'MatchCard';

const styles = StyleSheet.create({
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: 'row',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  photoContainer: {
    position: 'relative',
    marginRight: 16,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EDEDED',
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#D7263D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  matchScoreBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#F9D423',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  matchScoreText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000000',
  },
  matchInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  matchName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 4,
  },
  matchDetails: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  matchDetail: {
    fontSize: 14,
    color: '#666',
  },
  matchLocation: {
    fontSize: 14,
    color: '#D7263D',
    fontWeight: '600',
    marginBottom: 8,
  },
  matchBio: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
});

export default MatchCard;

