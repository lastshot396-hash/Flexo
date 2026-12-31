
import React, { useState, useEffect } from "react";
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
const MUTED = "#888899";
const GREEN = "#22C55E";

export default function App() {
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);

  const player = useVideoPlayer(null, (p) => {
    p.loop = false;
  });

  useEffect(() => {
    const sub = player.addListener("timeUpdate", (event) => {
      setCurrentTime(event.currentTime || 0);
      setDuration(player.duration || 0);
    });

    const playingSub = player.addListener(
      "playingChange",
      (event) => {
        setPlaying(event.isPlaying);
      }
    );

    return () => {
      sub.remove();
      playingSub.remove();
    };
  }, [player]);

  const formatTime = (seconds) => {
    const s = Math.max(0, Math.floor(seconds || 0));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const importVideo = async () => {
    try {
      setLoading(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Allow FLEXO to access your phone's video gallery."
        );
        setLoading(false);
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["videos"],
          allowsEditing: false,
          quality: 1,
        });

      if (result.canceled || !result.assets?.length) {
        setLoading(false);
        return;
      }

      const selected = result.assets[0];

      setVideo(selected);
      setCurrentTime(0);
      setDuration(selected.duration ? selected.duration / 1000 : 0);
      setTrimStart(0);
      setTrimEnd(selected.duration ? selected.duration / 1000 : 0);

      player.replace({ uri: selected.uri });

      setLoading(false);
    } catch (error) {
      setLoading(false);
      Alert.alert("Import Error", String(error));
    }
  };

  const togglePlayback = () => {
    if (!video) {
      Alert.alert("No Video", "Import a video first.");
      return;
    }

    if (playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  const seekTo = (seconds) => {
    if (!video) return;

    const safeTime = Math.max(
      0,
      Math.min(seconds, duration || 0)
    );

    player.currentTime = safeTime;
    setCurrentTime(safeTime);
  };

  const setStartMarker = () => {
    if (!video) return;

    if (currentTime >= trimEnd) {
      Alert.alert(
        "Invalid Trim",
        "Trim start must be before trim end."
      );
      return;
    }

    setTrimStart(currentTime);
  };

  const setEndMarker = () => {
    if (!video) return;

    if (currentTime <= trimStart) {
      Alert.alert(
        "Invalid Trim",
        "Trim end must be after trim start."
      );
      return;
    }

    setTrimEnd(currentTime);
  };

  const resetTrim = () => {
    setTrimStart(0);
    setTrimEnd(duration);
    seekTo(0);
  };

  const removeVideo = () => {
    player.pause();
    player.replace(null);

    setVideo(null);
    setCurrentTime(0);
    setDuration(0);
    setTrimStart(0);
    setTrimEnd(0);
    setPlaying(false);
  };

  const selectedDuration = Math.max(
    0,
    trimEnd - trimStart
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>
            FLEXO<Text style={styles.logoDot}>.</Text>
          </Text>
          <Text style={styles.subtitle}>
            VIDEO EDITOR
          </Text>
        </View>

        <View style={styles.proBadge}>
          <Text style={styles.proText}>STUDIO</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Your Workspace
          </Text>
          <Text style={styles.sectionSubtitle}>
            Create something amazing
          </Text>
        </View>

        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle}>
              VIDEO PREVIEW
            </Text>

            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>PREVIEW</Text>
            </View>
          </View>

          <View style={styles.videoContainer}>
            {video ? (
              <VideoView
                player={player}
                style={styles.video}
                nativeControls={false}
                contentFit="contain"
              />
            ) : (
              <View style={styles.emptyPreview}>
                <View style={styles.playIcon}>
                  <Text style={styles.playIconText}>▶</Text>
                </View>

                <Text style={styles.emptyTitle}>
                  No video selected
                </Text>

                <Text style={styles.emptySubtitle}>
                  Import a video from your phone
                </Text>
              </View>
            )}

            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator
                  size="large"
                  color={PURPLE}
                />
                <Text style={styles.loadingText}>
                  Loading video...
                </Text>
              </View>
            )}
          </View>

          <View style={styles.playerControls}>
            <TouchableOpacity
              style={styles.smallControl}
              onPress={() => seekTo(currentTime - 5)}
            >
              <Text style={styles.controlText}>-5s</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.playButton}
              onPress={togglePlayback}
            >
              <Text style={styles.playButtonText}>
                {playing ? "Ⅱ" : "▶"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.smallControl}
              onPress={() => seekTo(currentTime + 5)}
            >
              <Text style={styles.controlText}>+5s</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.timeRow}>
            <Text style={styles.timeText}>
              {formatTime(currentTime)}
            </Text>

            <Text style={styles.timeText}>
              {formatTime(duration)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.importButton}
          onPress={importVideo}
          disabled={loading}
        >
          <Text style={styles.importButtonText}>
            ＋ Import Video From Gallery
          </Text>
        </TouchableOpacity>

        {video && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Clip Trimming
              </Text>
              <Text style={styles.sectionSubtitle}>
                Adjust your clip's start and end points
              </Text>
            </View>

            <View style={styles.trimCard}>
              <View style={styles.trimHeader}>
                <Text style={styles.trimTitle}>
                  TRIM CONTROLS
                </Text>

                <TouchableOpacity onPress={resetTrim}>
                  <Text style={styles.resetText}>
                    Reset
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.timeline}>
                <View style={styles.timelineTrack}>
                  <View
                    style={[
                      styles.timelineSelection,
                      {
                        left:
                          duration > 0
                            ? `${(trimStart / duration) * 100}%`
                            : "0%",
                        width:
                          duration > 0
                            ? `${(selectedDuration / duration) * 100}%`
                            : "100%",
                      },
                    ]}
                  />
                </View>

                <View style={styles.markerRow}>
                  <Text style={styles.markerLabel}>
                    START {formatTime(trimStart)}
                  </Text>

                  <Text style={styles.markerLabel}>
                    END {formatTime(trimEnd)}
                  </Text>
                </View>
              </View>

              <View style={styles.trimButtons}>
                <TouchableOpacity
                  style={styles.trimButton}
                  onPress={setStartMarker}
                >
                  <Text style={styles.trimButtonText}>
                    ◀ Set Start Here
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.trimButton}
                  onPress={setEndMarker}
                >
                  <Text style={styles.trimButtonText}>
                    Set End Here ▶
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.durationBox}>
                <Text style={styles.durationLabel}>
                  SELECTED CLIP DURATION
                </Text>

                <Text style={styles.durationValue}>
                  {formatTime(selectedDuration)}
                </Text>
              </View>

              <Text style={styles.hint}>
                Play the video, pause at your desired point,
                then set the start or end marker.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.removeButton}
              onPress={removeVideo}
            >
              <Text style={styles.removeButtonText}>
                Remove Video
              </Text>
            </TouchableOpacity>
          </>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>
            FLEXO
          </Text>

          <Text style={styles.footerText}>
            Your creativity. Your timeline.
          </Text>

          <Text style={styles.version}>
            FLEXO STUDIO • 1.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    paddingTop: Platform.OS === "android" ? 35 : 50,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#252535",
  },

  logo: {
    fontSize: 30,
    fontWeight: "900",
    color: WHITE,
    letterSpacing: 2,
  },

  logoDot: {
    color: PURPLE,
  },

  subtitle: {
    color: MUTED,
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 2,
  },

  proBadge: {
    backgroundColor: "#29183E",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PURPLE,
  },

  proText: {
    color: PURPLE,
    fontWeight: "800",
    fontSize: 11,
  },

  content: {
    padding: 18,
    paddingBottom: 50,
  },

  sectionHeader: {
    marginTop: 10,
    marginBottom: 16,
  },

  sectionTitle: {
    color: WHITE,
    fontSize: 22,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 5,
  },

  previewCard: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#29293B",
  },

  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  previewTitle: {
    color: MUTED,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#20202D",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
    marginRight: 6,
  },

  liveText: {
    color: GREEN,
    fontSize: 9,
    fontWeight: "800",
  },

  videoContainer: {
    height: 220,
    backgroundColor: "#050508",
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  video: {
    width: "100%",
    height: "100%",
  },

  emptyPreview: {
    alignItems: "center",
    justifyContent: "center",
  },

  playIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#25153A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  playIconText: {
    color: PURPLE,
    fontSize: 24,
  },

  emptyTitle: {
    color: WHITE,
    fontWeight: "700",
    fontSize: 15,
  },

  emptySubtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 8,
  },

  loadingOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#000000BB",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: WHITE,
    marginTop: 12,
  },

  playerControls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    gap: 25,
  },

  smallControl: {
    backgroundColor: "#252535",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },

  controlText: {
    color: WHITE,
    fontWeight: "700",
  },

  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: PURPLE,
    justifyContent: "center",
    alignItems: "center",
  },

  playButtonText: {
    color: WHITE,
    fontSize: 20,
    fontWeight: "900",
  },

  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  timeText: {
    color: MUTED,
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },

  importButton: {
    backgroundColor: PURPLE,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
    marginTop: 18,
    marginBottom: 22,
  },

  importButtonText: {
    color: WHITE,
    fontSize: 15,
    fontWeight: "800",
  },

  trimCard: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#29293B",
  },

  trimHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  trimTitle: {
    color: WHITE,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },

  resetText: {
    color: PURPLE,
    fontSize: 13,
    fontWeight: "700",
  },

  timeline: {
    marginTop: 25,
    marginBottom: 20,
  },

  timelineTrack: {
    height: 12,
    backgroundColor: "#303040",
    borderRadius: 8,
    overflow: "hidden",
  },

  timelineSelection: {
    position: "absolute",
    height: 12,
    backgroundColor: PURPLE,
    borderRadius: 8,
  },

  markerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  markerLabel: {
    color: PURPLE,
    fontSize: 11,
    fontWeight: "800",
  },

  trimButtons: {
    flexDirection: "row",
    gap: 10,
  },

  trimButton: {
    flex: 1,
    backgroundColor: "#29203A",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#543577",
  },

  trimButtonText: {
    color: WHITE,
    fontSize: 11,
    fontWeight: "700",
  },

  durationBox: {
    backgroundColor: "#11111A",
    borderRadius: 12,
    padding: 16,
    marginTop: 18,
    alignItems: "center",
  },

  durationLabel: {
    color: MUTED,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "800",
  },

  durationValue: {
    color: PURPLE,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 8,
  },

  hint: {
    color: MUTED,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 15,
  },

  removeButton: {
    marginTop: 14,
    padding: 14,
    alignItems: "center",
  },

  removeButtonText: {
    color: "#F87171",
    fontWeight: "700",
  },

  footer: {
    alignItems: "center",
    marginTop: 35,
    paddingTop: 25,
    borderTopWidth: 1,
    borderTopColor: "#252535",
  },

  footerLogo: {
    color: PURPLE,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 3,
  },

  footerText: {
    color: MUTED,
    fontSize: 12,
    marginTop: 8,
  },

  version: {
    color: "#555566",
    fontSize: 10,
    marginTop: 14,
  },
});

