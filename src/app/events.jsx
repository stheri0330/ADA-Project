import { useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { CATEGORIES } from "@/data/mockEvents";
import { API_URL } from "@/lib/session";
import { colors } from "@/theme";

// Turns one row of the events table into the shape the cards use.
// Table columns: id, name, category, organizer, location, description, link, time, created_at
function toEventItem(row) {
  return {
    id: String(row.id),
    category: row.category,
    title: row.name ?? "",
    organizer: row.organizer ?? "",
    date: row.time ? new Date(row.time).toLocaleDateString() : "", // "time" holds the date
    time: "",
    location: row.location ?? "",
    description: row.description ?? "",
    link: row.link ?? "",
  };
}

/**
 * Upcoming Events page ("/events").
 * The header and footer come from _layout.tsx, so this file is only the page content.
 */
export default function UpcomingEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Runs once when the page opens: gets every event from the backend (GET /events)
  useEffect(() => {
    fetch(`${API_URL}/events`)
      .then((response) => response.json())
      .then((rows) => {
        if (!Array.isArray(rows)) throw new Error(rows.error || "Bad response");
        setEvents(rows.map(toEventItem));
      })
      .catch((err) => setLoadError("Could not load events: " + err.message))
      .finally(() => setLoading(false));
  }, []);

  // The header's search box puts its text in the address as ?q=...
  const { q: query = "" } = useLocalSearchParams();
  const searchQuery = String(query);

  const q = searchQuery.toLowerCase();
  const matches = (ev) => !q || `${ev.title} ${ev.organizer}`.toLowerCase().includes(q);
  const visible = events.filter(matches);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Upcoming Events</Text>
        {loading && <Text style={styles.muted}>Loading events...</Text>}
        {loadError !== "" && <Text style={styles.muted}>{loadError}</Text>}

        {CATEGORIES.map((cat) => {
          const total = events.filter((ev) => ev.category === cat.key).length;
          const shown = visible.filter((ev) => ev.category === cat.key);
          if (q && shown.length === 0) return null; // hide empty sections while searching

          return (
            <EventSection
              key={cat.key}
              label={cat.label}
              count={total}
              startOpen={cat.startOpen}
              forceOpen={q !== ""}
              events={shown}
            />
          );
        })}

        {q !== "" && visible.length === 0 && (
          <Text style={styles.muted}>No events match “{searchQuery}”.</Text>
        )}
    </ScrollView>
  );
}

/** One collapsible category: Clubs, Workshops, Internships. */
function EventSection({ label, count, startOpen, forceOpen, events }) {
  const [open, setOpen] = useState(startOpen);
  const isOpen = open || forceOpen; // searching opens every section with matches

  return (
    <View style={styles.section}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        style={styles.sectionHead}
      >
        <Ionicons name={isOpen ? "caret-down" : "caret-forward"} size={14} color={colors.text} />
        <Text style={styles.sectionTitle}>{label}</Text>
        <Text style={styles.muted}>({count})</Text>
      </Pressable>

      {isOpen && (
        <View style={styles.cardList}>
          {events.length === 0 ? (
            <Text style={[styles.muted, styles.empty]}>No upcoming events yet.</Text>
          ) : (
            events.map((ev, i) => (
              // Match the mockup: the first Clubs card starts open.
              <EventCard key={ev.id} event={ev} startOpen={ev.category === "clubs" && i === 0} />
            ))
          )}
        </View>
      )}
    </View>
  );
}

/** One expandable event card. */
function EventCard({ event, startOpen }) {
  const [open, setOpen] = useState(startOpen);

  const rows = [
    ["Organizer", event.organizer],
    ["Date", event.date],
    ["Time", event.time],
    ["Location", event.location],
  ].filter(([, value]) => value !== ""); // skip empty fields (e.g. internships have no time)

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.cardHead}
      >
        <Ionicons name={open ? "caret-down" : "caret-forward"} size={12} color={colors.text} />
        <Text style={styles.cardTitle}>
          <WithPlaceholders text={event.title} />
        </Text>
      </Pressable>

      {open && (
        <View style={styles.cardBody}>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.metaRow}>
              <Text style={[styles.muted, styles.metaLabel]}>{label}</Text>
              <Text style={styles.metaValue}>
                <WithPlaceholders text={value} />
              </Text>
            </View>
          ))}

          <Text style={styles.body}>
            <WithPlaceholders text={event.description} />
          </Text>

          {/* Opens the event's link from the database */}
          <Pressable
            accessibilityRole="button"
            style={styles.button}
            onPress={() => event.link && Linking.openURL(event.link)}
          >
            <Text style={styles.buttonText}>
              {event.category === "workshops" ? "Register" : "Learn more"}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

/**
 * Shows text, highlighting each {{placeholder}} in yellow.
 * Must be used inside a <Text>. Once real data arrives nothing matches,
 * so the text just shows normally.
 */
function WithPlaceholders({ text }) {
  const parts = String(text).split(/(\{\{\w+\}\})/).filter(Boolean);
  const pieces = parts.map((part, i) =>
    /^\{\{\w+\}\}$/.test(part) ? (
      <Text key={i} style={styles.placeholder}>{part}</Text>
    ) : (
      part
    )
  );
  return <>{pieces}</>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40, width: "100%", maxWidth: 1100, alignSelf: "center" },
  title: { fontSize: 28, fontWeight: "700", color: colors.text, marginBottom: 12 },
  muted: { color: colors.muted, fontSize: 14 },

  section: { marginBottom: 10 },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text },

  cardList: { gap: 10 },
  empty: { marginLeft: 22, fontStyle: "italic" },

  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 10,
  },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, minHeight: 44 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: "700", color: colors.text },
  cardBody: { paddingHorizontal: 16, paddingBottom: 16, paddingLeft: 32, gap: 8 },

  metaRow: { flexDirection: "row", gap: 12 },
  metaLabel: { width: 80 },
  metaValue: { flex: 1, fontSize: 15, color: colors.text },
  body: { fontSize: 15, color: colors.text },

  button: {
    alignSelf: "flex-start",
    backgroundColor: colors.band,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    marginTop: 4,
  },
  buttonText: { color: colors.white, fontWeight: "600" },

  placeholder: {
    backgroundColor: colors.placeholderBg,
    color: colors.placeholderText,
    fontFamily: "monospace",
  },
});
