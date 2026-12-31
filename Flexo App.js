
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";

import * as MediaLibrary from "expo-media-library";
import { VideoView, useVideoPlayer } from "expo-video";

const BG = "#0B0B12";
const CARD = "#171722";
const PURPLE = "#A855F7";
const WHITE = "#FFFFFF";
const MUTED = "#888899";

export default function App() {
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [permission, setPermission] = useState(false);

  const player = useVideoPlayer(null, (player) => {
    player.loop = false;
  });

  const loadVideos = useCallback(async () => {
    try {
      setLoading(true);

      const result =
        await MediaLibrary.requestPermissionsAsync(
          false,
          ["video"]
        );

      if (!result.granted) {
        setPermission(false);
        Alert.alert(
          "Permission Required",
          "Allow FLEXO to access your phone's video gallery in Android settings."
        );
        return;
      }

      setPermission(true);

      const assets = await MediaLibrary.getAssetsAsync({
        mediaType: MediaLibrary.MediaType.video,
        first: 100,
        sortBy: [MediaLibrary.SortBy.creationTime],
      });

      setVideos(assets.assets);
    } catch (error) {
      Alert.alert(
        "Gallery Error",
        "Could not load your videos. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  useEffect(() => {
    if (selectedVideo) {
      player.replace(selectedVideo.uri);
      player.play();
    }
  }, [selectedVideo, player]);

  const formatTime = (seconds) => {
    const s = Math.floor(seconds || 0);
    const m = Math.floor(s / 60);
    const sec = s % 60;

    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const renderVideo = ({ item }) => (
    <TouchableOpacity
      style={styles.videoCard}
      onPress={() => setSelectedVideo(item)}
    >
      <View style={styles.videoIcon}>
        <Text style={styles.playIcon}>▶</Text>
      </View>

      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle} numberOfLines={1}>
          {item.filename || "My Video"}
        </Text>

        <Text style={styles.videoDetails}>
          {formatTime(item.duration)} • Video
        </Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={BG}
        barStyle="light-content"
      />

      <View style={styles.header}>
        <Text style={styles.logo}>
          FLEX<Text style={{ color: PURPLE }}>O</Text>
        </Text>

        <Text style={styles.subtitle}>
          YOUR VIDEO STUDIO
        </Text>
      </View>

      {selectedVideo ? (
        <View style={styles.playerContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              player.pause();
              setSelectedVideo(null);
            }}
          >
            <Text style={styles.backText}>
              ‹  BACK TO GALLERY
            </Text>
          </TouchableOpacity>

          <VideoView
            player={player}
            style={styles.player}
            nativeControls
            contentFit="contain"
          />

          <Text style={styles.selectedTitle}>
            {selectedVideo.filename}
          </Text>

          <Text style={styles.playerSubtitle}>
            Ready for editing in FLEXO
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.welcome}>
            <Text style={styles.welcomeTitle}>
              Your Videos
            </Text>

            <Text style={styles.welcomeSubtitle}>
              Choose a video from your phone to get started.
            </Text>
          </View>

          <View style={styles.galleryHeader}>
            <Text style={styles.sectionTitle}>
              PHONE GALLERY
            </Text>

            <TouchableOpacity onPress={loadVideos}>
              <Text style={styles.refresh}>↻ Refresh</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator
                size="large"
                color={PURPLE}
              />
              <Text style={styles.loadingText}>
                Loading your videos...
              </Text>
            </View>
          ) : videos.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>▣</Text>

              <Text style={styles.emptyTitle}>
                No Videos Found
              </Text>

              <Text style={styles.emptySubtitle}>
                {permission
                  ? "No videos were found in the accessible gallery."
                  : "Allow FLEXO to access your phone's video library."}
              </Text>

              <TouchableOpacity
                style={styles.button}
                onPress={loadVideos}
              >
                <Text style={styles.buttonText}>
                  SCAN GALLERY AGAIN
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={videos}
              renderItem={renderVideo}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.list}
              ListHeaderComponent={
                <Text style={styles.count}>
                  {videos.length} VIDEOS FOUND
                </Text>
              }
            />
          )}
        </>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          FLEXO • CREATE WITHOUT LIMITS
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },

  header: {
    padding: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#252535",
  },

  logo: {
    color: WHITE,
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 3,
  },

  subtitle: {
    color: MUTED,
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 4,
  },

  welcome: {
    padding: 22,
  },

  welcomeTitle: {
    color: WHITE,
    fontSize: 26,
    fontWeight: "bold",
  },

  welcomeSubtitle: {
    color: MUTED,
    fontSize: 13,
    marginTop: 8,
  },

  galleryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 12,
  },

  sectionTitle: {
    color: WHITE,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },

  refresh: {
    color: PURPLE,
    fontSize: 13,
  },

  list: {
    padding: 16,
    paddingBottom: 30,
  },

  count: {
    color: MUTED,
    fontSize: 11,
    marginBottom: 12,
  },

  videoCard: {
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  videoIcon: {
    width: 52,
    height: 52,
    backgroundColor: "#28203B",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  playIcon: {
    color: PURPLE,
    fontSize: 22,
  },

  videoInfo: {
    flex: 1,
    marginLeft: 14,
  },

  videoTitle: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "bold",
  },

  videoDetails: {
    color: MUTED,
    fontSize: 11,
    marginTop: 6,
  },

  arrow: {
    color: PURPLE,
    fontSize: 26,
    paddingHorizontal: 6,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: MUTED,
    marginTop: 14,
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },

  emptyIcon: {
    color: PURPLE,
    fontSize: 55,
    marginBottom: 20,
  },

  emptyTitle: {
    color: WHITE,
    fontSize: 21,
    fontWeight: "bold",
  },

  emptySubtitle: {
    color: MUTED,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 22,
  },

  button: {
    backgroundColor: PURPLE,
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 25,
  },

  buttonText: {
    color: WHITE,
    fontWeight: "bold",
    fontSize: 12,
  },

  playerContainer: {
    flex: 1,
    padding: 18,
  },

  backButton: {
    paddingVertical: 15,
  },

  backText: {
    color: PURPLE,
    fontWeight: "bold",
  },

  player: {
    width: "100%",
    height: 250,
    backgroundColor: "#000000",
    borderRadius: 14,
  },

  selectedTitle: {
    color: WHITE,
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 20,
  },

  playerSubtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 8,
  },

  footer: {
    padding: 18,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#252535",
  },

  footerText: {
    color: MUTED,
    fontSize: 10,
    letterSpacing: 2,
  },
});
