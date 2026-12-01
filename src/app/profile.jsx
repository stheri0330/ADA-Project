import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme";
import { API_URL, getUserId } from "@/lib/session";

const INTERESTS = ["Mentor", "Teammates", "Study partner", "Opportunities"];

export default function UserInfoScreen() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [interests, setInterests] = useState([]);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false); // false = "Update info", true = "Save info"
  const [error, setError] = useState("");

  // Runs EVERY time this page is shown (not just the first time),
  // so it picks up a different account after logging out and back in.
  useFocusEffect(
    useCallback(() => {
      const userId = getUserId();
      setError("");
      setName("");
      setUsername("");
      setEmail("");
      if (!userId) {
        setError("Please log in first.");
        return;
      }

      fetch(`${API_URL}/users/${userId}`)
        .then((response) => response.json())
        .then((user) => {
          if (user.error) {
            setError(user.error);
            return;
          }
          setName(user.name ?? "");
          setUsername(user.username ?? "");
          setEmail(user.email ?? "");
        })
        .catch(() => setError("Could not reach the server. Is the backend running?"));
    }, [])
  );

  // First click: "Update info" -> unlocks the boxes, button becomes "Save info".
  // Second click: "Save info" -> locks them again and shows "Your information is saved."
  async function handleButtonPress() {
    if (!editing) {
      setEditing(true);
      setSaved(false);
      return;
    }

    // Save: send the new info to the backend (PUT /users/:id)
    try {
      const response = await fetch(`${API_URL}/users/${getUserId()}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not save your information.");
        return;
      }

      setError("");
      setEditing(false);
      setSaved(true);
    } catch (err) {
      setError("Could not reach the server. Is the backend running?");
    }
  }

  function toggleInterest(interest) {
    setInterests((selected) =>
      selected.includes(interest)
        ? selected.filter((item) => item !== interest)
        : [...selected, interest],
    );
    setSaved(false);
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.profile}>
            <Image
              source={require("../../assets/images/profile.png")}
              style={styles.avatar}
              resizeMode="cover"
              accessibilityLabel="Profile photo"
            />
            <Text style={styles.profileHint}>Branch Out Profile</Text>
            {error ? <Text style={styles.errorMessage}>{error}</Text> : null}
          </View>

          <View style={styles.fields}>
            <ProfileField label="Name" editable={editing} value={name} onChangeText={setName} placeholder="Your name" />
            <ProfileField label="User" editable={editing} value={username} onChangeText={setUsername} placeholder="Username" />
            <ProfileField
              label="Email"
              editable={editing}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.interests}>
            <Text style={styles.sectionTitle}>Looking for</Text>
            <View style={styles.interestList}>
              {INTERESTS.map((interest) => {
                const selected = interests.includes(interest);
                return (
                  <Pressable
                    key={interest}
                    onPress={() => toggleInterest(interest)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    style={styles.interestOption}
                  >
                    <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                      {selected ? <Ionicons name="checkmark" size={16} color={colors.white} /> : null}
                    </View>
                    <Text style={styles.interestText}>{interest}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={handleButtonPress}
            accessibilityRole="button"
            style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}
          >
            <Text style={styles.saveButtonText}>{editing ? "Save info" : "Update info"}</Text>
          </Pressable>
          {saved ? <Text style={styles.savedMessage}>Your information is saved.</Text> : null}
        </View>
      </View>
    </ScrollView>
  );
}

function ProfileField({ label, keyboardType = "default", ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        {...inputProps}
        style={styles.input}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#d8deea",
    backgroundColor: colors.white,
    gap: 20,
  },
  profile: {
    alignItems: "center",
    gap: 8,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: "#dbe9f2",
    alignItems: "center",
    justifyContent: "center",
  },
  profileHint: {
    color: colors.muted,
    fontSize: 14,
  },
  fields: {
    gap: 14,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#c8ced8",
    backgroundColor: "#f3f4f6",
    color: colors.text,
    fontSize: 16,
  },
  interests: {
    gap: 12,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  interestList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  interestOption: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingRight: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#687386",
    borderRadius: 5,
    backgroundColor: colors.white,
  },
  checkboxSelected: {
    borderColor: colors.band,
    backgroundColor: colors.band,
  },
  interestText: {
    color: colors.text,
    fontSize: 16,
  },
  saveButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: colors.band,
  },
  saveButtonPressed: {
    opacity: 0.8,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  errorMessage: {
    color: "#fd2121",
    fontSize: 14,
  },
  savedMessage: {
    marginTop: -12,
    color: "#246b3c",
    fontSize: 14,
    textAlign: "center",
  },
});
