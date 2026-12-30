
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { VideoView, useVideoPlayer } from "expo-video";

const BG = "#0B0B12";
const CARD = "#171722";
const PURPLE = "#A855F7";
const WHITE = "#FFFFFF";
const MUTED = "#9292A5";

export default function App() {
  const [videoUri, setVideoUri] = useState(null);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [loading, setLoading] = useState(false);

  const player = useVideoPlayer(null, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 0.25;
  });

  useEffect(() => {
    const timeSubscription = player.addListener(
      "timeUpdate",
      () => {
        setPosition(player.currentTime || 0);
      }
    );

    const statusSubscription = player.addListener(
      "statusChange",
      (event) => {
        if (event.status === "readyToPlay") {
          const videoDuration = player.duration || 0;

          setDuration(videoDuration);
          setPosition(player.currentTime || 0);
          setTrimStart(0);
          setTrimEnd(videoDuration);
        }
      }
    );

    return () => {
      timeSubscription.remove();
      statusSubscription.remove();
    };
  }, [player]);

  const formatTime = (seconds) => {
    const value = Math.max(0, Math.floor(seconds || 0));
    const minutes = Math.floor(value / 60);
    const secs = value % 60;

    return `${minutes}:${String(secs).padStart(2, "0")}`;
  };

  const importVideo = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission needed",
          "Please allow gallery access."
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["videos"],
          allowsEditing: false,
          quality: 1,
        });

      if (result.canceled) return;

      const uri = result.assets[0].uri;

      setLoading(true);
      setVideoUri(uri);
      setDuration(0);
      setPosition(0);
      setTrimStart(0);
      setTrimEnd(0);

      player.pause();
      player.replace({ uri });
    } catch (error) {
      Alert.alert("Import failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  const setStart = () => {
    const current = Number(player.currentTime) || 0;

    if (current >= trimEnd) {
      Alert.alert(
        "Invalid start",
        "Start must be before the trim end."
      );
      return;
    }

    setPosition(current);
    setTrimStart(current);
  };

  const setEnd = () => {
    const current = Number(player.currentTime) || 0;

    if (current <= trimStart) {
      Alert.alert(
        "Invalid end",
        "End must be after the trim start."
      );
      return;
    }

    setPosition(current);
    setTrimEnd(current);
  };

  const playPause = () => {
    if (!videoUri) return;

    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  const resetTrim = () => {
    setTrimStart(0);
    setTrimEnd(duration);
    Alert.alert("Trim reset", "Full video selected.");
  };

  const selectedDuration = Math.max(
    0,
    trimEnd - trimStart
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>FLEXO</Text>
          <Text style={styles.subtitle}>VIDEO EDITOR</Text>
        </View>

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
              <Text style={styles.emptyIcon}>▶</Text>
              <Text style={styles.emptyText}>
                Import a video to begin editing
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.importButton}
          onPress={importVideo}
        >
          <Text style={styles.buttonText}>
            + IMPORT / REPLACE VIDEO
          </Text>
        </TouchableOpacity>

        {loading && (
          <ActivityIndicator color={PURPLE} />
        )}

        {videoUri && (
          <>
            <View style={styles.card}>
              <Text style={styles.heading}>PLAYBACK</Text>

              <Text style={styles.time}>
                {formatTime(position)} / {formatTime(duration)}
              </Text>

              <TouchableOpacity
                style={styles.playButton}
                onPress={playPause}
              >
                <Text style={styles.buttonText}>
                  {player.playing ? "PAUSE" : "PLAY"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.heading}>TRIM VIDEO</Text>

              <View style={styles.trimRow}>
                <View style={styles.trimBox}>
                  <Text style={styles.smallLabel}>
                    TRIM START
                  </Text>

                  <Text style={styles.trimTime}>
                    {formatTime(trimStart)}
                  </Text>

                  <TouchableOpacity
                    style={styles.smallButton}
                    onPress={setStart}
                  >
                    <Text style={styles.buttonText}>
                      SET START
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.trimBox}>
                  <Text style={styles.smallLabel}>
                    TRIM END
                  </Text>

                  <Text style={styles.trimTime}>
                    {formatTime(trimEnd)}
                  </Text>

                  <TouchableOpacity
                    style={styles.smallButton}
                    onPress={setEnd}
                  >
                    <Text style={styles.buttonText}>
                      SET END
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.durationBox}>
                <Text style={styles.smallLabel}>
                  SELECTED CLIP
                </Text>

                <Text style={styles.duration}>
                  {formatTime(selectedDuration)}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetTrim}
              >
                <Text style={styles.buttonText}>
                  RESET TRIM
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.heading}>
                EDITING TOOLS
              </Text>

              <Text style={styles.comingSoon}>
                More FLEXO editing tools coming soon.
              </Text>
            </View>
          </>
        )}

        <Text style={styles.footer}>
          FLEXO • CREATE WITHOUT LIMITS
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
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    marginVertical: 20,
  },
  logo: {
    color: PURPLE,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 5,
  },
  subtitle: {
    color: MUTED,
    fontSize: 11,
    letterSpacing: 4,
  },
  preview: {
    height: 230,
    backgroundColor: "#050508",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 18,
  },
  video: {
    width: "100%",
    height: "100%",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyIcon: {
    color: PURPLE,
    fontSize: 45,
  },
  emptyText: {
    color: MUTED,
    marginTop: 10,
  },
  importButton: {
    backgroundColor: PURPLE,
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: WHITE,
    fontWeight: "bold",
    fontSize: 13,
  },
  card: {
    backgroundColor: CARD,
    padding: 17,
    borderRadius: 15,
    marginTop: 18,
  },
  heading: {
    color: PURPLE,
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 15,
  },
  time: {
    color: WHITE,
    fontSize: 23,
    textAlign: "center",
    marginBottom: 15,
  },
  playButton: {
    backgroundColor: PURPLE,
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  trimRow: {
    flexDirection: "row",
    gap: 12,
  },
  trimBox: {
    flex: 1,
    backgroundColor: "#222230",
    padding: 12,
    borderRadius: 12,
  },
  smallLabel: {
    color: MUTED,
    fontSize: 10,
    fontWeight: "bold",
  },
  trimTime: {
    color: WHITE,
    fontSize: 25,
    marginVertical: 12,
  },
  smallButton: {
    backgroundColor: PURPLE,
    padding: 11,
    borderRadius: 8,
    alignItems: "center",
  },
  durationBox: {
    backgroundColor: "#222230",
    padding: 15,
    borderRadius: 12,
    marginTop: 16,
    alignItems: "center",
  },
  duration: {
    color: WHITE,
    fontSize: 30,
    fontWeight: "bold",
    marginTop: 8,
  },
  resetButton: {
    backgroundColor: "#383044",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },
  comingSoon: {
    color: MUTED,
  },
  footer: {
    color: MUTED,
    textAlign: "center",
    marginTop: 30,
    fontSize: 10,
    letterSpacing: 2,
  },
});
