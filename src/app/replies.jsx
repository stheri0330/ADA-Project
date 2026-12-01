import { useState, useEffect } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { useLocalSearchParams, useRouter } from 'expo-router';
import { API_URL, getUserId } from '@/lib/session';

// shows the questions and its replies. The user can add a reply using the dropdown input.
export default function Replies() {
    const router = useRouter();
    const { id, title, author, colour } = useLocalSearchParams();
    const [replies, setReplies] = useState([]);
    const [userName, setUserName] = useState('Anonymous');
    const [dropdownOpen, setDropdownOpen] = useState(false); 
    const [replyText, setReplyText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // fetches the user name and replies from the backend
    useEffect(() => {
    const userId = getUserId();
    if (userId) {
      fetch(`${API_URL}/users/${userId}`)
        .then((res) => res.json())
        .then((user) => {
          if (user?.name || user?.username) {
            setUserName(user.name || user.username);
          }
        })
        .catch((err) => console.error("Failed to load user:", err));
    }

    if (!id) return;
    fetch(`${API_URL}/questions/${id}/answers`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setReplies(data);
      })
      .catch((err) => console.error("Failed to load replies:", err));
  }, [id]);

    // adds the reply to the list of replies and resets the input field.
    const handlePostReply = async () => {
    if (!replyText.trim()) return;

    try {
    const res = await fetch(`${API_URL}/questions/${id}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_id: Number(id),
          body: replyText.trim(),
          author_name: userName,
        }),
      });

      const savedReply = await res.json();
      if (!res.ok) throw new Error(savedReply.error || "Failed to post reply");

      setReplies((prev) => [...prev, savedReply]);
      setReplyText("");
      setDropdownOpen(false);
    } catch (err) {
      console.error("Error posting reply:", err);
    }
    };
    
    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            {/* Back Button */}
            <Pressable onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backButtonText}>← Back</Text>
            </Pressable>

            {/* Question */}
            <View style={[styles.questionCard, { backgroundColor: colour }]}>
                <Text style={styles.questionTitle}>{title}</Text>
                <Text style={styles.questionAuthor}>Asked by: {author}</Text>
            </View>

            {/* Replies */}
            <ScrollView
                style={styles.repliesScroll}
                contentContainerStyle={styles.repliesContent}
                showsVerticalScrollIndicator={false}
            >
                {replies.length === 0 ? (
                    <Text style={styles.noRepliesText}>No replies yet. Be the first to reply!</Text>
                ) : (
                    replies.map((reply) => (
                        <View key={reply.id} style={styles.replyCard}>
                            <Text style={styles.replyAuthor}>{reply.author_name || 'Anonymous'}</Text>
                            <Text style={styles.replyBody}>{reply.body}</Text>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Dropdown toggle - reply input */}
            <View style={styles.dropdownWrapper}>
                <Pressable
                    style={styles.dropdownToggle}
                    onPress={() => setDropdownOpen((prev) => !prev)}
                >
                    <Text style={styles.dropdownHeaderText}>
                        Replies ({replies.length}) — {dropdownOpen ? 'Close' : 'Add a Reply'} 
                    </Text>
                    <Text style={styles.dropdownArrow}>{dropdownOpen ? '▲' : '▼'}</Text>
                </Pressable>

                {dropdownOpen && (
                    <View style={styles.dropdownBody}>
                        <TextInput
                            style={styles.TextInput}
                            placeholder="Write your reply..."
                            value={replyText}
                            onChangeText={setReplyText}
                            multiline
                        />
                        <Pressable style={styles.sendButton} onPress={handlePostReply}>
                            <Text style={styles.sendButtonText}>Post Reply</Text>
                        </Pressable>
                    </View>
                )}
            </View>
        </KeyboardAvoidingView>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f0f0',
        padding: 10,
    },
    backButton: {
        marginBottom: 10,
    },
    backButtonText: {
        fontSize: 16,
        color: '#007AFF',
    },
    //question banner
    questionCard: {
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
    },
    questionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    questionAuthor: {
        fontSize: 14,
        color: '#555',
    },
    repliesScroll: {
        flex: 1,
        marginBottom: 10,
    },
    repliesContent: {
        paddingBottom: 20,
    },
    noRepliesText: {
        textAlign: 'center',
        color: '#888',
        marginTop: 20,
    },
    replyCard: {
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 6,
        marginBottom: 8,
    },
    replyAuthor: {
        fontWeight: 'bold',
        marginBottom: 4,
    },
    replyBody: {
        fontSize: 14,
    },
    dropdownWrapper: {
        borderTopWidth: 1,
        borderColor: '#ccc',
        paddingTop: 10,
    },
    dropdownToggle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
    },
    dropdownHeaderText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    dropdownArrow: {
        fontSize: 16,
    },
    dropdownBody: {
        marginTop: 10,
    },
    TextInput: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        padding: 10,
        marginBottom: 10,
        backgroundColor: '#fff',
    },
    sendButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    sendButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});