import { ImageBackground } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View, TextInput, Modal, ScrollView } from "react-native";

const NOTE_COLORS = ['#72bdd4', '#5670b1', '#0759aa']; //light blue, medium blue, dark blue stickies

// Q&A Board page ("/qa"). Blank for now: the header and footer come from _layout.tsx.
export default function QAboard() {
    const [notes, setNotes] = useState([]);          // list of sticky notes
    const [showBoard, setShowBoard] = useState(false); // is the corkboard open
    const [newText, setNewText] = useState('');        // what the user is typing
    const [showPopup, setShowPopup] = useState(false); // is question popup open
    const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]); //selected colour for sticky note

    {/* add a new sticky note event */}
    const handleAddNote = () => {
       if (!newText.trim()) return;

        const createdNote = {
            id: Date.now().toString(),
            question: newText.trim(),
            color: selectedColor,
            replies: [],
        };
        
        {/* add the new note to the front of list and reset input for new sticky notes */}
        setNotes([createdNote, ...notes]);
        setNewText('');
        setShowPopup(false);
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
                {notes.map((note) => (
                    <View
                        key={note.id}
                        style={[styles.stickyNoteCard, { backgroundColor: note.color }]}
                    >
                        <Text style={styles.stickyNoteText}>{note.question}</Text>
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
        justifyContent: 'center',
        alignItems: 'center',
        width: '30%',
        minHeight: 100,
        padding: 12,
        margin: '1.5%',
        borderRadius: 8,
    },
    stickyNoteText: {
        width: '100%',
        textAlign: 'center',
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