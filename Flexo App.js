
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { VideoView, useVideoPlayer } from "expo-video";

const BG = "#0B0B12";
const CARD = "#171722";
const PURPLE = "#A855F7";
const WHITE = "#FFFFFF";
const MUTED = "#9999AA";

export default function App() {
  const [videoUri, setVideoUri] = useState(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);

  const importing = useRef(false);

  const player = useVideoPlayer(null, (p) => {
    p.timeUpdateEventInterval = 0.25;
  });

  useEffect(() => {
    const timeSub = player.addListener("timeUpdate", (event) => {
      setCurrentTime(event.currentTime || 0);
    });

    const sourceSub = player.addListener("sourceLoad", (event) => {
      const d = event.duration || 0;
      setDuration(d);
      setTrimStart(0);
      setTrimEnd(d);
      setCurrentTime(0);
      setLoading(false);
    });

    const statusSub = player.addListener("statusChange", (event) => {
      if (event.status === "error") {
        setLoading(false);
        Alert.alert(
          "Video Error",
          "FLEXO could not load this video. Try another file."
        );
      }
    });

    return () => {
      timeSub.remove();
      sourceSub.remove();
      statusSub.remove();
    };
  }, [player]);

  const formatTime = (seconds) => {
    const total = Math.max(0, Math.floor(seconds || 0));
    const minutes = Math.floor(total / 60);
    const secs = total % 60;
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const importVideo = async () => {
    if (importing.current) return;

    importing.current = true;
    setLoading(true);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: false,
        quality: 1,
        legacy: Platform.OS === "android",
      });

      if (result.canceled || !result.assets?.length) {
        setLoading(false);
        return;
      }

      const asset = result.assets[0];

      if (!asset.uri) {
        throw new Error("The selected video has no URI.");
      }

      setVideoUri(asset.uri);
      setCurrentTime(0);
      setPlaying(false);

      player.pause();
      player.replace({ uri: asset.uri });

      setDuration(asset.duration ? asset.duration / 1000 : 0);
      setTrimStart(0);
      setTrimEnd(asset.duration ? asset.duration / 1000 : 0);
    } catch (error) {
      Alert.alert(
        "Import Error",
        error?.message || "Could not import this video."
      );
    } finally {
      setLoading(false);
      importing.current = false;
    }
  };

  const togglePlayback = () => {
    if (!videoUri) return;

    if (playing) {
      player.pause();
      setPlaying(false);
    } else {
      player.play();
      setPlaying(true);
    }
  };

  const seek = (seconds) => {
    if (!videoUri) return;
    const next = Math.max(0, Math.min(duration, currentTime + seconds));
    player.currentTime = next;
    setCurrentTime(next);
  };

  const markStart = () => {
    const next = Math.min(currentTime, trimEnd);
    setTrimStart(next);
  };

  const markEnd = () => {
    const next = Math.max(currentTime, trimStart);
    setTrimEnd(next);
  };

  const resetTrim = () => {
    setTrimStart(0);
    setTrimEnd(duration);
  };

  const removeVideo = () => {
    player.pause();
    setVideoUri(null);
    setDuration(0);
    setCurrentTime(0);
    setTrimStart(0);
    setTrimEnd(0);
    setPlaying(false);
  };

  const selectedDuration = Math.max(0, trimEnd - trimStart);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>FLEXO</Text>
        <Text style={styles.subtitle}>VIDEO STUDIO</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>VIDEO PREVIEW</Text>

          <View style={styles.preview}>
            {videoUri ? (
              <VideoView
                player={player}
                style={styles.video}
                nativeControls
                contentFit="contain"
              />
            ) : (
              <View style={styles.empty}>
                <Text style={styles.videoIcon}>▶</Text>
                <Text style={styles.emptyTitle}>No Video Selected</Text>
                <Text style={styles.emptyText}>
                  Import a video to start editing
                </Text>
              </View>
            )}

            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={PURPLE} />
                <Text style={styles.loadingText}>Loading Video...</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={importVideo}
            disabled={loading}
          >
            <Text style={styles.primaryText}>
              {videoUri ? "+ Replace Video" : "+ Import Video"}
            </Text>
          </TouchableOpacity>

          {videoUri && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={removeVideo}
            >
              <Text style={styles.secondaryText}>Remove Video</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>PLAYBACK CONTROLS</Text>

          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => seek(-5)}
              disabled={!videoUri}
            >
              <Text style={styles.controlText}>-5s</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.playButton}
              onPress={togglePlayback}
              disabled={!videoUri}
            >
              <Text style={styles.playText}>
                {playing ? "Ⅱ PAUSE" : "▶ PLAY"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => seek(5)}
              disabled={!videoUri}
            >
              <Text style={styles.controlText}>+5s</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>TRIM EDITOR</Text>

          <Text style={styles.label}>Current Position</Text>
          <Text style={styles.value}>{formatTime(currentTime)}</Text>

          <View style={styles.trimButtons}>
            <TouchableOpacity
              style={styles.trimButton}
              onPress={markStart}
              disabled={!videoUri}
            >
              <Text style={styles.trimText}>Set Start</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.trimButton}
              onPress={markEnd}
              disabled={!videoUri}
            >
              <Text style={styles.trimText}>Set End</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.trimInfo}>
            <View>
              <Text style={styles.label}>Start Point</Text>
              <Text style={styles.value}>{formatTime(trimStart)}</Text>
            </View>
            <View>
              <Text style={styles.label}>End Point</Text>
              <Text style={styles.value}>{formatTime(trimEnd)}</Text>
            </View>
          </View>

          <View style={styles.durationBox}>
            <Text style={styles.label}>Selected Clip Duration</Text>
            <Text style={styles.durationValue}>
              {formatTime(selectedDuration)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={resetTrim}
            disabled={!videoUri}
          >
            <Text style={styles.secondaryText}>Reset Trim</Text>
          </TouchableOpacity>

          <Text style={styles.note}>
            Trim markers select the clip range. Video export will be added
            separately.
          </Text>
        </View>

        <Text style={styles.footer}>
          FLEXO VIDEO STUDIO · MADE FOR CREATORS
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#292938",
  },
  logo: {
    fontSize: 32,
    fontWeight: "900",
    color: PURPLE,
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 11,
    color: MUTED,
    letterSpacing: 3,
    marginTop: 4,
  },
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#292938",
  },
  sectionTitle: {
    color: PURPLE,
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 2,
    marginBottom: 16,
  },
  preview: {
    width: "100%",
    height: 220,
    backgroundColor: "#050508",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    justifyContent: "center",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  videoIcon: {
    color: PURPLE,
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    color: WHITE,
    fontSize: 16,
    fontWeight: "700",
  },
  emptyText: {
    color: MUTED,
    fontSize: 12,
    marginTop: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#050508CC",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: WHITE,
    marginTop: 12,
  },
  primaryButton: {
    backgroundColor: PURPLE,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryText: {
    color: WHITE,
    fontWeight: "800",
    fontSize: 15,
  },
  secondaryButton: {
    backgroundColor: "#292938",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryText: {
    color: WHITE,
    fontWeight: "700",
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  timeText: {
    color: WHITE,
    fontWeight: "700",
    fontSize: 14,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  controlButton: {
    backgroundColor: "#292938",
    padding: 14,
    borderRadius: 10,
  },
  controlText: {
    color: WHITE,
    fontWeight: "700",
  },
  playButton: {
    backgroundColor: PURPLE,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  playText: {
    color: WHITE,
    fontWeight: "900",
  },
  label: {
    color: MUTED,
    fontSize: 12,
  },
  value: {
    color: WHITE,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 5,
  },
  trimButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  trimButton: {
    flex: 1,
    backgroundColor: PURPLE,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  trimText: {
    color: WHITE,
    fontWeight: "800",
  },
  trimInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },
  durationBox: {
    backgroundColor: "#252032",
    padding: 16,
    borderRadius: 12,
    marginTop: 22,
  },
  durationValue: {
    color: PURPLE,
    fontWeight: "900",
    fontSize: 26,
    marginTop: 8,
  },
  note: {
    color: MUTED,
    fontSize: 11,
    textAlign: "center",
    marginTop: 18,
    lineHeight: 17,
  },
  footer: {
    color: MUTED,
    textAlign: "center",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 8,
  },
});
