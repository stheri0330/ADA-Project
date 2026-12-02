import { ImageBackground } from "expo-image";
import { useState, useEffect } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View, TextInput, Modal, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { API_URL, getUserId } from '@/lib/session';

const NOTE_COLORS = ['#72bdd4', '#5670b1', '#0759aa']; //light blue, medium blue, dark blue stickies

// Q&A Board page ("/qa"). Blank for now: the header and footer come from _layout.tsx.
export default function QAboard() {
    const router = useRouter();
    const [notes, setNotes] = useState([]);          // list of sticky notes
    const [showBoard, setShowBoard] = useState(false); // is the corkboard open
    const [newText, setNewText] = useState('');        // what the user is typing
    const [showPopup, setShowPopup] = useState(false); // is question popup open
    const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]); //selected colour for sticky note
    const [userName, setUserName] = useState("Anonymous");
    const [deleteError, setDeleteError] = useState('');
    
    // fetches the user name and questions from the backend
    useEffect(() => {
    const userId = getUserId();
    if (userId) {
      fetch(`${API_URL}/users/${userId}`)
        .then((res) => res.json())
        .then((user) => {
          if (user?.name || user?.username) {
                        setUserName(user.username || user.name);
          }
        })
        .catch((err) => console.error("Failed to load user:", err));
    }

    fetch(`${API_URL}/questions`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setNotes(data);
      })
      .catch((err) => console.error("Failed to load questions:", err));
  }, []);

    {/* add a new sticky note event */}
    const handleAddNote = async () => {
       if (!newText.trim()) return;

       const displayName = userName || 'Anonymous';

       try {
            const res = await fetch(`${API_URL}/questions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: newText.trim(),
                    author: displayName,
                    color: selectedColor,
                }),
            });
            const savedQuestion = await res.json();
            if (!res.ok) throw new Error(savedQuestion.error || "Failed to save question.");

            {/* add the new note to the front of list and reset input for new sticky notes */}
            setNotes([savedQuestion, ...notes]);
            setNewText('');
            setShowPopup(false);
        } catch (err) {
            console.error('Error saving question:', err);
        }
    };

    const handleDeleteNote = (note) => {
        const deleteNote = async () => {
            try {
                const res = await fetch(`${API_URL}/questions/${note.id}`, { method: 'DELETE' });
                const result = await res.json();
                if (!res.ok) throw new Error(result.error || 'Failed to delete question.');
                setNotes((currentNotes) => currentNotes.filter((item) => item.id !== note.id));
                setDeleteError('');
            } catch (err) {
                setDeleteError(err.message || 'Failed to delete question.');
            }
        };

        const message = `Delete "${note.title}" and its replies?`;
        if (Platform.OS === 'web') {
            if (window.confirm(message)) deleteNote();
            return;
        }

        Alert.alert('Delete question?', message, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: deleteNote },
        ]);
    };

    return (
        <ImageBackground source={require('../../assets/images/corkboard.png')} style={styles.page}>
            <View style={styles.titleBubble}>
                <Text style={styles.titleText}>Q&A</Text>
            </View>

            {/* colour options for sticky notes */}
            <View style={styles.colourRow}>
                {NOTE_COLORS.map((color) => (
                    <Pressable
                        key={color}
                        onPress={() => setSelectedColor(color)}
                        style={[
                            styles.colourCircle,
                            { backgroundColor: color },
                            selectedColor === color && styles.selectedCircle, // highlights the active choice
                        ]}
                    />
                ))}
            </View>
            
            {/* scrollable corkboard with sticky notes */}
            <ScrollView
                style={styles.boardScroll}
                contentContainerStyle={styles.boardContent}
                showsVerticalScrollIndicator={false}
            >
                {deleteError ? <Text style={styles.deleteError}>{deleteError}</Text> : null}
                {notes.map((note) => (
                    <View
                        key={note.id}
                        style={[styles.stickyNoteCard, { backgroundColor: note.color }]}
                    >
                        <Pressable
                            style={styles.stickyNoteOpen}
                            onPress={() => router.push({
                                pathname: '/replies',
                                params: {
                                    id: note.id,
                                    title: note.title,
                                    author: note.author,
                                    colour: note.color,
                                },
                            })}
                        >
                            <Text style={styles.stickyNoteText}>{note.title}</Text>
                        </Pressable>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Delete question"
                            onPress={() => handleDeleteNote(note)}
                            style={styles.deleteNoteButton}
                        >
                            <Text style={styles.deleteNoteText}>×</Text>
                        </Pressable>
                    </View>
                ))}
            </ScrollView>

            {/* red '+' button */}
            <Pressable
                style={styles.Button}
                onPress={() => setShowPopup(true)}
            >
                <Text style={styles.ButtonText}>+</Text>
            </Pressable>

            {/* sticky note popup */}
            <Modal
                visible={showPopup}
                animationType="none"
                transparent={true}
                onRequestClose={() => setShowPopup(false)}
            >
                <View style={styles.stickyNoteQuestion}>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Enter your question..."
                        value={newText}
                        onChangeText={setNewText}
                    />
                    <Pressable
                        style={[styles.stickyNoteButton, { backgroundColor: selectedColor }]}
                        onPress={handleAddNote}
                    >
                        <Text style={styles.stickyButtonText}>Add Note</Text>
                    </Pressable>
                </View>
            </Modal>
        </ImageBackground>
    )
}

const styles = StyleSheet.create({
    titleText: {
        textAlign: 'center',
        fontSize: 22,
        fontWeight: '200',
    },
    titleBubble: {
        alignSelf: 'center',
        backgroundColor: '#B8D8D8',
        paddingVertical: 10,
        paddingHorizontal: 48,
        borderRadius: 20,
    },
    page: {
        flex: 1,
        
        justifyContent: 'flex-start',
        padding: 20,
        backgroundColor: '#ffffff',
    },
    boardScroll: {
        flex: 1,
        width: '100%',
        marginTop: 16,
    },
    boardContent: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignContent: 'flex-start',
        paddingBottom: 72,
    },
    Button: {
        position: 'absolute',
        bottom: 24,
        left: 24,
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#8B0000', 
        justifyContent: 'center',   // centers the '+' vertically
        alignItems: 'center',       // centers the '+' horizontally
        elevation: 4,
    },
    ButtonText: {
        color: '#FFFFFF',
        fontSize: 50,
        fontWeight: '200',
        bottom: 4,
        left: 0.25,
    },
    colourRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20,
    },
    colourCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginHorizontal: 10,
    },
    selectedCircle: {
        borderWidth: 2,
        borderColor: '#000000',
    },
    stickyNoteQuestion: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    stickyNoteCard: {
        width: '26%',
        maxWidth: 260,
        minHeight: 100,
        padding: 10,
        margin: '1.5%',
        borderRadius: 8,
    },
    stickyNoteOpen: {
        flex: 1,
        minHeight: 66,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stickyNoteText: {
        width: '100%',
        textAlign: 'center',
    },
    deleteNoteButton: {
        position: 'absolute',
        top: 5,
        right: 5,
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.65)',
    },
    deleteNoteText: {
        color: '#8B0000',
        fontSize: 20,
        lineHeight: 22,
        marginTop: -2,
    },
    deleteError: {
        width: '100%',
        color: '#8B0000',
        textAlign: 'center',
        marginBottom: 10,
    },
    textInput: {
        width: '30%',
        height: 40,
        borderRadius: 8,
        paddingHorizontal: 10,
        marginBottom: 20,
        backgroundColor: '#fff',
    },
    stickyNoteButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    stickyButtonText: {
        color: '#fff',
        fontSize: 16,
    },
});