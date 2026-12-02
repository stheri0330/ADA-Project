import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

const OPTIONS = [
  "Connect with other women+ in tech",
  "Find internship and job opportunities",
  "Join Hackathons and tech events",
  "Others",
];

const MAX_CHOICES = 2;

export default function SurveyGoals() {
  const router = useRouter();
  const [selected, setSelected] = useState([]);

  const toggle = (option) => {
    if (selected.includes(option)) {
      setSelected(selected.filter((o) => o !== option));
    } else if (selected.length < MAX_CHOICES) {
      setSelected([...selected, option]);
    }
  };

  const handleNext = () => {
    console.log("Survey answers (goals):", selected); // TODO: save to backend later
    router.push("/home");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What are you looking to get out of this app?</Text>
      <Text style={styles.hint}>(Max {MAX_CHOICES} choices)</Text>

      {OPTIONS.map((option) => {
        const isSelected = selected.includes(option);
        return (
          <TouchableOpacity
            key={option}
            style={[styles.option, isSelected && styles.optionSelected]}
            onPress={() => toggle(option)}
          >
            <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}

      <View style={styles.buttonRow}>
        <TouchableOpacity onPress={() => (router.canGoBack() ? router.back() : router.push("/"))}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 32, justifyContent: "center", maxWidth: 700, alignSelf: "center", width: "100%" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 12 },
  hint: { fontSize: 12, marginBottom: 20 },
  option: { backgroundColor: "#d9d9d9", padding: 16, marginBottom: 16 },
  optionSelected: { backgroundColor: "#728dc4" },
  optionText: { fontSize: 16 },
  optionTextSelected: { color: "white", fontWeight: "bold" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 16 },
  backText: { fontSize: 16 },
  nextButton: { backgroundColor: "#728dc4", paddingVertical: 10, paddingHorizontal: 24, borderRadius: 4 },
  nextText: { color: "white", fontWeight: "bold", fontSize: 16 },
});