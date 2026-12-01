import { useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

const BLUE = "#698ec9";
const BLUE_DARK = "#00319b";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// Article of the Day (change these to update the article)
const ARTICLE = {
  date: "Tuesday, Nov 10, 2026",
  title: "How to Break Into Tech | 10 Tips for Underrepresented Groups",
  link: "https://example.com/article",
};

// Highlighted event range on the calendar (month is 0-based: 10 = November)
const EVENT_RANGE = { year: 2026, month: 10, start: 9, end: 13 };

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
    <Pressable
      style={styles.articlePanel}
      onPress={() => Linking.openURL(ARTICLE.link)}
    >
      <Text style={styles.articleHeading}>Article of the Day</Text>

      {/* Placeholder for the article picture */}
      <View style={styles.articleImage}>
        <Text style={styles.placeholderText}>Article image</Text>
      </View>

      <Text style={styles.articleDate}>{ARTICLE.date}</Text>
      <Text style={styles.articleTitle}>{ARTICLE.title}</Text>
    </Pressable>
  );
}

function Calendar() {
  const [month, setMonth] = useState(10); // November
  const [year, setYear] = useState(2026);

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
  const showRange =
    year === EVENT_RANGE.year && month === EVENT_RANGE.month;

  function getDayType(item) {
    if (item.outside || !showRange) return "normal";
    if (item.day === EVENT_RANGE.start) return "start";
    if (item.day === EVENT_RANGE.end) return "end";
    if (item.day > EVENT_RANGE.start && item.day < EVENT_RANGE.end) return "range";
    return "normal";
  }

  return (
    <View style={styles.calendar}>
      <View style={styles.calendarControls}>
        <Pressable style={styles.arrowButton} onPress={prevMonth}>
          <Text style={styles.arrowText}>‹</Text>
        </Pressable>

        <Text style={styles.calendarTitle}>
          {MONTHS[month]} {year}
        </Text>

        <Pressable style={styles.arrowButton} onPress={nextMonth}>
          <Text style={styles.arrowText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((name) => (
          <View key={name} style={styles.cell}>
            <Text style={styles.weekday}>{name}</Text>
          </View>
        ))}

        {days.map((item, index) => {
          const type = getDayType(item);
          return (
            <View key={index} style={styles.cell}>
              <View
                style={[
                  styles.day,
                  type === "range" && styles.dayRange,
                  (type === "start" || type === "end") && styles.dayEdge,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    item.outside && styles.dayOutside,
                    (type === "start" || type === "end") && styles.dayEdgeText,
                  ]}
                >
                  {item.day}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function NewsBoard() {
  return (
    <View style={styles.newsBoard}>
      <Text style={styles.newsHeading}>News Board</Text>
    </View>
  );
}

export default function HomePage() {
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={[styles.layout, isWide && styles.layoutWide]}>
        <View style={isWide ? styles.mainWide : styles.full}>
          <ArticleOfTheDay />
        </View>

        <View style={isWide ? styles.sidebarWide : styles.full}>
          <Calendar />
          <NewsBoard />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 20,
    backgroundColor: "#fff",
  },
  layout: {
    width: "100%",
    maxWidth: 1160,
    alignSelf: "center",
    gap: 28,
  },
  layoutWide: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  full: {
    width: "100%",
    gap: 28,
  },
  mainWide: {
    flex: 1,
    minWidth: 0,
  },
  sidebarWide: {
    width: 365,
    gap: 28,
  },

  // Article of the Day
  articlePanel: {
    backgroundColor: "#d9d9d9",
    padding: 16,
  },
  articleHeading: {
    fontSize: 40,
    fontWeight: "800",
    marginBottom: 14,
    color: "#000",
  },
  articleImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#bfbfbf",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  placeholderText: {
    color: "#666",
    fontSize: 16,
  },
  articleDate: {
    fontSize: 15,
    color: "#333",
    marginBottom: 6,
  },
  articleTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#000",
  },

  // Calendar
  calendar: {
    borderWidth: 1,
    borderColor: "#e8e8e8",
    borderRadius: 18,
    padding: 16,
    backgroundColor: "#fff",
  },
  calendarControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: {
    fontSize: 26,
    color: BLUE_DARK,
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2c2c2c",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: "14.2857%",
    paddingVertical: 2,
    alignItems: "stretch",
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
    color: "#aaa",
  },
  dayRange: {
    backgroundColor: "#f5f5f5",
    borderRadius: 0,
  },
  dayEdge: {
    backgroundColor: "#2c2c2c",
  },
  dayEdgeText: {
    color: "#fff",
    fontWeight: "700",
  },

  // News Board
  newsBoard: {
    borderWidth: 2,
    borderColor: "#9c9caf",
    minHeight: 215,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  newsHeading: {
    fontSize: 32,
    fontWeight: "800",
    color: "#000",
  },
});
