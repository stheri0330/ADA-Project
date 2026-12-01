import { useState } from 'react';
import { Image } from 'react-native';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { API_URL, setUserId } from '@/lib/session'; // NEW

export default function HomeScreen() {
  const router = useRouter(); // NEW
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  // NEW: asks the backend if the email + password are right
  async function handleLogin() {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || 'Invalid email or password.');
        return;
      }

      setUserId(data.id);      // remember who logged in
      setMessage('');
      router.replace('/home'); // replace = the back button won't return to login
    } catch (err) {
      setMessage('Could not reach the server. Is the backend running?');
    }
  }

  return (
    <View style={styles.page}>
      <View style={styles.container}>
      <Image
        source={require('../../assets/images/profile.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>Welcome To Branch Out</Text>
      <Text style={styles.p}>Log into your women+ in tech community</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#878a8f"
        keyboardAppearance="light"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#878a8f"
        keyboardAppearance="light"
        autoCapitalize="none"
        secureTextEntry // NEW: hides the password (keyboardType="password" isn't a real option)
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={handleLogin} // NEW: pressing Enter logs in
      />
      <Pressable onPress={handleLogin} style={styles.button}>
        <Text style={styles.buttonText}>Log in</Text>
      </Pressable>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <View style={styles.signupPrompt}>
        <Text style={styles.signupPromptText}>Don't have an account? </Text>
        <Link href="/signup" asChild>
          <Pressable>
            <Text style={styles.signupLink}>Sign up here</Text>
          </Pressable>
        </Link>
      </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    marginBottom: 20,
    color: '#090101',
  },
  p: {
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 20,
    marginLeft: 40,
    color: '#878a8f',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#090101',
  },
  button: {
    backgroundColor: '#6385d0',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    color: '#090101',
    fontSize: 16,
    fontWeight: '600',
  },
  message: {
    marginTop: 14,
    fontSize: 14,
    color: '#fd2121',
  },
  signupPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupPromptText: {
    fontSize: 14,
    color: '#878a8f',
  },
  signupLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6385d0',
  },
  logo: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginBottom: 16,
  },
});
