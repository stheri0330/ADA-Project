import { useEffect, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@/lib/session";

const BLUE = "#698ec9";
const BLUE_DARK = "#00319b";
const BLUE_LIGHT = "#e9edf5";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// Article of the Day (change these to update the article)
const ARTICLE = {
  date: "Tuesday, Nov 10, 2026",
  title: "How to Break Into Tech | 10 Tips for Underrepresented Groups",
  summary:
    "Practical tips on building a portfolio, finding mentors and landing your first internship.",
  link: "https://example.com/article",
};

// News posts shown on the News Board.
// These are sample posts written for Branch Out. Edit or add more here.
const NEWS = [
  {
    id: "news-1",
    tag: "Women in Tech",
    title: "Women in Tech Spotlight: meet the mentors",
    body:
      "This month we're featuring women working in software, design and data. They share how they got started and what they wish they knew as students.",
    link: "",
  },
  {
    id: "news-2",
    tag: "Branch Out",
    title: "New: ask questions on the Q&A Board",
    body: "Post a question about school, careers or coding and get answers from mentors.",
    link: "",
  },
];

// The "time" column is a DATE, e.g. "2026-11-09T00:00:00.000Z".
// Reading only the first 10 characters avoids the date shifting a day because of time zones.
function parseDate(value) {
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return { year, month: month - 1, day };
}

function dateKey(year, month, day) {
  return `${year}-${month}-${day}`;
}

// Builds the list of days to show for a month, including the
// greyed-out days from the previous and next month.
function getCalendarDays(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const days = [];

  for (let i = firstWeekday - 1; i >= 0; i--) {
    days.push({ day: daysInPrevMonth - i, outside: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({ day: d, outside: false });
  }
  let next = 1;
  while (days.length % 7 !== 0) {
    days.push({ day: next, outside: true });
    next++;
  }
  return days;
}

function ArticleOfTheDay() {
  return (
    <Pressable style={styles.card} onPress={() => Linking.openURL(ARTICLE.link)}>
      <Text style={styles.label}>ARTICLE OF THE DAY</Text>

      {/* Placeholder for the article picture */}
      <View style={styles.articleImage}>
        <Ionicons name="newspaper-outline" size={48} color={BLUE} />
      </View>

      <Text style={styles.muted}>{ARTICLE.date}</Text>
      <Text style={styles.articleTitle}>{ARTICLE.title}</Text>
      <Text style={styles.bodyText}>{ARTICLE.summary}</Text>

      <View style={styles.readButton}>
        <Text style={styles.readButtonText}>Read article</Text>
        <Ionicons name="arrow-forward" size={16} color="#fff" />
      </View>
    </Pressable>
  );
}

function Calendar({ eventDays }) {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  }

  const days = getCalendarDays(year, month);

  return (
    <View style={styles.card}>
      <View style={styles.calendarControls}>
        <Pressable style={styles.arrowButton} onPress={prevMonth}>
          <Ionicons name="chevron-back" size={20} color={BLUE_DARK} />
        </Pressable>

        <Text style={styles.calendarTitle}>
          {MONTHS[month]} {year}
        </Text>

        <Pressable style={styles.arrowButton} onPress={nextMonth}>
          <Ionicons name="chevron-forward" size={20} color={BLUE_DARK} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((name) => (
          <View key={name} style={styles.cell}>
            <Text style={styles.weekday}>{name}</Text>
          </View>
        ))}

        {days.map((item, index) => {
          const isToday =
            !item.outside &&
            item.day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();
          const hasEvent =
            !item.outside && eventDays.includes(dateKey(year, month, item.day));

          return (
            <View key={index} style={styles.cell}>
              <View style={[styles.day, isToday && styles.today]}>
                <Text
                  style={[
                    styles.dayText,
                    item.outside && styles.dayOutside,
                    isToday && styles.todayText,
                  ]}
                >
                  {item.day}
                </Text>
                {hasEvent && (
                  <View style={[styles.eventDot, isToday && styles.eventDotToday]} />
                )}
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.legend}>
        <View style={styles.eventDot} />
        <Text style={styles.muted}>Event day</Text>
      </View>
    </View>
  );
}

function NewsBoard({ upcoming, loading }) {
  const router = useRouter();

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>News Board</Text>

      {/* Upcoming events from the database */}
      <Text style={styles.label}>UPCOMING EVENTS</Text>
      {loading && <Text style={styles.muted}>Loading events...</Text>}
      {!loading && upcoming.length === 0 && (
        <Text style={styles.muted}>No upcoming events yet.</Text>
      )}
      {upcoming.map((event) => {
        const d = parseDate(event.time);
        return (
          <Pressable
            key={event.id}
            style={styles.eventRow}
            onPress={() => router.push("/events")}
          >
            <View style={styles.dateBadge}>
              <Text style={styles.dateBadgeMonth}>{SHORT_MONTHS[d.month]}</Text>
              <Text style={styles.dateBadgeDay}>{d.day}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.eventName} numberOfLines={1}>
                {event.name}
              </Text>
              <Text style={styles.muted} numberOfLines={1}>
                {event.location || event.organizer}
              </Text>
            </View>
          </Pressable>
        );
      })}
      <Pressable onPress={() => router.push("/events")}>
        <Text style={styles.link}>See all events</Text>
      </Pressable>

      <View style={styles.divider} />

      {/* News posts */}
      <Text style={styles.label}>NEWS</Text>
      {NEWS.map((post) => (
        <Pressable
          key={post.id}
          style={styles.newsPost}
          onPress={() => post.link && Linking.openURL(post.link)}
        >
          <View style={styles.tag}>
            <Text style={styles.tagText}>{post.tag}</Text>
          </View>
          <Text style={styles.newsTitle}>{post.title}</Text>
          <Text style={styles.bodyText}>{post.body}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function HomePage() {
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get all events once (GET /events, already sorted by date)
  useEffect(() => {
    fetch(`${API_URL}/events`)
      .then((response) => response.json())
      .then((rows) => {
        if (Array.isArray(rows)) setEvents(rows);
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  // Days that have an event, for the dots on the calendar
  const eventDays = events
    .filter((e) => e.time)
    .map((e) => {
      const d = parseDate(e.time);
      return dateKey(d.year, d.month, d.day);
    });

  // The next 3 events from today onward
  const now = new Date();
  const todayNumber =
    now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const upcoming = events
    .filter((e) => {
      if (!e.time) return false;
      const d = parseDate(e.time);
      return d.year * 10000 + (d.month + 1) * 100 + d.day >= todayNumber;
    })
    .slice(0, 3);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.page}>
      <View style={styles.layout}>
        <Text style={styles.welcome}>Welcome to Branch Out</Text>
        <Text style={styles.welcomeSub}>
          Read something new, find an event, and connect with mentors.
        </Text>

        <View style={[styles.columns, isWide && styles.columnsWide]}>
          <View style={isWide ? styles.mainWide : styles.full}>
            <ArticleOfTheDay />
          </View>

          <View style={isWide ? styles.sidebarWide : styles.full}>
            <Calendar eventDays={eventDays} />
            <NewsBoard upcoming={upcoming} loading={loading} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#f6f7fb",
  },
  page: {
    padding: 24,
  },
  layout: {
    width: "100%",
    maxWidth: 1160,
    alignSelf: "center",
  },
  welcome: {
    fontSize: 30,
    fontWeight: "800",
    color: "#141414",
  },
  welcomeSub: {
    fontSize: 16,
    color: "#555",
    marginTop: 4,
    marginBottom: 20,
  },
  columns: {
    gap: 24,
  },
  columnsWide: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  full: {
    width: "100%",
    gap: 24,
  },
  mainWide: {
    flex: 1,
    minWidth: 0,
  },
  sidebarWide: {
    width: 365,
    gap: 24,
  },
  flex: {
    flex: 1,
  },

  // Shared card look
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e6e8ef",
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    color: BLUE_DARK,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#141414",
    marginBottom: 14,
  },
  muted: {
    fontSize: 13,
    color: "#777",
  },
  bodyText: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
    marginTop: 4,
  },
  link: {
    color: BLUE_DARK,
    fontWeight: "700",
    marginTop: 6,
  },

  // Article of the Day
  articleImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    maxHeight: 340,
    borderRadius: 12,
    backgroundColor: BLUE_LIGHT,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  articleTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#141414",
    marginTop: 4,
  },
  readButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: BLUE,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    marginTop: 16,
  },
  readButtonText: {
    color: "#fff",
    fontWeight: "700",
  },

  // Calendar
  calendarControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  arrowButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BLUE_LIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#2c2c2c",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: "14.2857%",
    padding: 2,
  },
  weekday: {
    textAlign: "center",
    color: "#aaa",
    fontSize: 12,
    paddingVertical: 6,
  },
  day: {
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 14,
    color: "#2c2c2c",
  },
  dayOutside: {
    color: "#c4c4c4",
  },
  today: {
    backgroundColor: BLUE,
  },
  todayText: {
    color: "#fff",
    fontWeight: "700",
  },
  eventDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: BLUE_DARK,
    marginTop: 2,
  },
  eventDotToday: {
    backgroundColor: "#fff",
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },

  // News Board
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  dateBadge: {
    width: 48,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: BLUE_LIGHT,
    alignItems: "center",
  },
  dateBadgeMonth: {
    fontSize: 11,
    fontWeight: "700",
    color: BLUE_DARK,
  },
  dateBadgeDay: {
    fontSize: 18,
    fontWeight: "800",
    color: BLUE_DARK,
  },
  eventName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#141414",
  },
  divider: {
    height: 1,
    backgroundColor: "#e6e8ef",
    marginVertical: 16,
  },
  newsPost: {
    marginBottom: 14,
  },
  tag: {
    alignSelf: "flex-start",
    backgroundColor: "#fde7f1",
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 999,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#a3185a",
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#141414",
  },
});
