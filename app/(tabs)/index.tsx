// index.tsx
import React, { useEffect, useState } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import NfcManager, { NfcTech, Ndef } from 'react-native-nfc-manager';

// start NFC manager
function initNFC() {
  NfcManager.start()
    .then(() => console.log("NFC Manager started"))
    .catch((e) => console.warn("NFC init error", e));
}

export default function App() {
  const [nfcValue, setNfcValue] = useState<string | null>(null);

  useEffect(() => {
    initNFC();

    return () => {
      NfcManager.cancelTechnologyRequest().catch(() => {});
    };
  }, []);

 const readNfc = async () => {
  try {
    await NfcManager.requestTechnology(NfcTech.Ndef);
    const tag = await NfcManager.getTag();

    console.log("Tag:", tag);

    if (
      tag &&
      tag.ndefMessage &&
      Array.isArray(tag.ndefMessage) &&
      tag.ndefMessage.length > 0
    ) {
      const ndefRecord = tag.ndefMessage[0];
      const payload = ndefRecord.payload;

      // Convert to Uint8Array
      const payloadBytes = Uint8Array.from(payload);
      const decoded = Ndef.text.decodePayload(payloadBytes);

      setNfcValue(decoded); // Show on screen
    } else {
      Alert.alert("Empty or non-NDEF tag");
    }
  } catch (e) {
    console.warn("NFC error", e);
    Alert.alert("Error reading tag", String(e));
  } finally {
    NfcManager.cancelTechnologyRequest().catch(() => {});
  }
};


  return (
    <View style={styles.container}>
      <Text style={styles.title}>NFC Number Reader</Text>

      <TouchableOpacity onPress={readNfc} style={styles.button}>
        <Text style={styles.buttonText}>Scan NFC Tag</Text>
      </TouchableOpacity>

      <Text style={styles.result}>
        {nfcValue ? `Read Value: ${nfcValue}` : 'No value read yet'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, marginBottom: 20 },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 30,
  },
  buttonText: { color: '#fff', fontSize: 18 },
  result: { fontSize: 20 },
});
