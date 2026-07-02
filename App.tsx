import * as FileSystem from "expo-file-system/legacy";
import * as Updates from "expo-updates";
import { Button, StyleSheet, Text, View } from "react-native";

// Burst async-module work, then reload mid-flight: the closures' last release
// destroys the promise's JSI values after teardown → jsi::Pointer::~Pointer crash.
function reloadWithInFlightWork() {
  for (let i = 0; i < 30; i++) {
    // SDK 57 global fetch is expo/fetch → exercises NativeResponse.
    void fetch(`https://picsum.photos/1200?r=${Math.random()}`)
      .then((r) => r.arrayBuffer())
      .catch(() => {});
    // Legacy downloads exercise EXSessionTaskDispatcher.
    void FileSystem.createDownloadResumable(
      `https://picsum.photos/1200?d=${Math.random()}`,
      `${FileSystem.cacheDirectory}repro-${i}.jpg`
    )
      .downloadAsync()
      .catch(() => {});
  }
  setTimeout(() => void Updates.reloadAsync(), 150);
}

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.hint}>
        Requires a Release build with expo-updates enabled. Tap repeatedly — the
        crash is a race and usually triggers within a few attempts.
      </Text>
      <Button title="Reload with in-flight work" onPress={reloadWithInFlightWork} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 16 },
  hint: { textAlign: "center", color: "#666" },
});
