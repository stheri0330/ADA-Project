
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";

const OPTIONS = [
  "Data science",
  "Cybersecurity",
  "Game Development",
  "Hardware",
  "UI & UX design",
  "Machine learning",
  "Hackathons",
  "Others",
];

const MAX_CHOICES = 3;

export default function Survey1() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [otherText, setOtherText] = useState("");

  const isSmallScreen = width <= 850;
  const isPhone = width <= 480;

  const toggle = (option) => {
    if (selected.includes(option)) {
      setSelected(selected.filter((item) => item !== option));

      if (option === "Others") {
        setOtherText("");
      }
    } else if (selected.length < MAX_CHOICES) {
      setSelected([...selected, option]);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    }
  };

  const handleNext = () => {
    const answers = selected.map((option) => {
      if (option === "Others" && otherText.trim()) {
        return otherText.trim();
      }

      return option;
    });

    console.log("Survey answers (fields):", answers);
  };

  return (
    <View style={styles.page}>
      <View style={[styles.header, isSmallScreen && styles.headerSmall]}>
        <View
          style={[
            styles.navBackground,
            isSmallScreen && styles.navBackgroundSmall,
          ]}
        >
          <View
            style={[
              styles.navLinks,
              isSmallScreen && styles.navLinksSmall,
            ]}
          >
            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navText}>Home</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navText}>Q&amp;A Board</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navText}>Upcoming Events</Text>
            </TouchableOpacity>

            <View
              style={[
                styles.searchBox,
                isSmallScreen && styles.searchBoxSmall,
              ]}
            >
              <TextInput
                style={styles.searchInput}
                placeholder="Search"
                value={search}
                onChangeText={setSearch}
              />
              <Text style={styles.searchIcon}>⌕</Text>
            </View>
          </View>
        </View>

        <View style={[styles.brand, isSmallScreen && styles.brandSmall]}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarSymbol}>●</Text>
          </View>
          <Text style={styles.brandText}>Branch Out</Text>
        </View>
      </View>

      <ScrollView
        style={styles.main}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.mainContent,
          isPhone && styles.mainContentPhone,
        ]}
      >
        <View style={styles.survey}>
          <Text
            style={[
              styles.title,
              isSmallScreen && styles.titleSmall,
              isPhone && styles.titlePhone,
            ]}
          >
            What fields are you interested in?
          </Text>

          <Text style={styles.hint}>
            (Max {MAX_CHOICES} choices)
          </Text>

          <View style={styles.optionsGrid}>
            {OPTIONS.map((option) => {
              const isSelected = selected.includes(option);

              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.option,
                    isSmallScreen && styles.optionSmall,
                    isPhone && styles.optionPhone,
                    isSelected && styles.optionSelected,
                  ]}
                  onPress={() => toggle(option)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSmallScreen && styles.optionTextSmall,
                      isPhone && styles.optionTextPhone,
                      isSelected && styles.optionTextSelected,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selected.includes("Others") && (
            <View style={styles.otherContainer}>
              <Text style={styles.otherLabel}>
                Please specify:
              </Text>

              <TextInput
                style={styles.otherInput}
                placeholder="Enter another field..."
                placeholderTextColor="#888888"
                value={otherText}
                onChangeText={setOtherText}
                maxLength={100}
              />
            </View>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={handleBack}
              style={styles.backButton}
            >
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleNext}
              style={styles.nextButton}
            >
              <Text style={styles.nextText}>Next →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View
          style={[
            styles.footerContact,
            isSmallScreen && styles.footerContactSmall,
          ]}
        >
          <Text style={styles.footerText}>
            Contact Us: info@branchout.com
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#ffffff",
  },

  header: {
    width: "100%",
    minHeight: 89,
    backgroundColor: "#6b8fc8",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 22,
    gap: 28,
  },

  navBackground: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#b9c6d9",
    borderRadius: 40,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },

  navLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  navItem: {
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: 150,
    backgroundColor: "#ffffff",
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    paddingHorizontal: 12,
  },

  navText: {
    color: "#1680c8",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },

  searchBox: {
    flex: 1,
    minWidth: 110,
    height: 39,
    backgroundColor: "#ffffff",
    borderRadius: 30,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111111",
    paddingVertical: 0,
  },

  searchIcon: {
    fontSize: 24,
    color: "#111111",
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },

  avatarPlaceholder: {
    width: 34,
    height: 40,
    backgroundColor: "#e8f2f9",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarSymbol: {
    fontSize: 25,
    color: "#b5d5e7",
  },

  brandText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111111",
  },

  main: {
    flex: 1,
  },

  mainContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 55,
    paddingHorizontal: 24,
  },

  survey: {
    width: "100%",
    maxWidth: 760,
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    color: "#111111",
    marginBottom: 48,
  },

  hint: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#111111",
    marginBottom: 23,
  },

  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 34,
  },

  option: {
    width: "42%",
    minHeight: 48,
    backgroundColor: "#d9d9d9",
    paddingVertical: 10,
    paddingHorizontal: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  optionSelected: {
    backgroundColor: "#728dc4",
  },

  optionText: {
    color: "#111111",
    fontSize: 19,
    fontWeight: "bold",
    textAlign: "center",
  },

  optionTextSelected: {
    color: "#ffffff",
  },

  otherContainer: {
    marginTop: 20,
    marginBottom: 10,
  },

  otherLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#111111",
    marginBottom: 10,
  },

  otherInput: {
    width: "100%",
    minHeight: 48,
    backgroundColor: "#f2f2f2",
    borderWidth: 1,
    borderColor: "#b9c6d9",
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: "#111111",
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
  },

  backButton: {
    paddingVertical: 10,
  },

  backText: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#111111",
  },

  nextButton: {
    backgroundColor: "#728dc4",
    paddingVertical: 9,
    paddingHorizontal: 22,
  },

  nextText: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#ffffff",
  },

  footer: {
    width: "100%",
    minHeight: 58,
    backgroundColor: "#6b8fc8",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 18,
  },

  footerContact: {
    width: "43%",
    minHeight: 34,
    backgroundColor: "#ffffff",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 15,
  },

  footerText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1680c8",
    textAlign: "center",
  },

  headerSmall: {
    flexWrap: "wrap",
    gap: 12,
  },

  navBackgroundSmall: {
    flexBasis: "100%",
  },

  navLinksSmall: {
    flexWrap: "wrap",
  },

  searchBoxSmall: {
    flexBasis: "100%",
  },

  brandSmall: {
    marginLeft: "auto",
  },

  titleSmall: {
    fontSize: 26,
  },

  titlePhone: {
    fontSize: 23,
  },

  mainContentPhone: {
    paddingVertical: 35,
    paddingHorizontal: 16,
  },

  optionSmall: {
    width: "47%",
  },

  optionPhone: {
    minHeight: 55,
  },

  optionTextSmall: {
    fontSize: 15,
  },

  optionTextPhone: {
    fontSize: 13,
  },

  footerContactSmall: {
    width: "100%",
  },
});

