import { useState } from 'react';
import { Image } from 'react-native';
import { View, Text, TextInput, Pressable, StyleSheet} from 'react-native';
import { Link } from 'expo-router';

export default function HomeScreen() {
  const [user, setUser] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');

  function handleLogin() {
    if (email === 'user@example.com' && password === 'password') {
      setMessage('Login successful!');
    } else {
      setMessage('Invalid email or password.');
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
      <Text style={styles.title}>Create an Account</Text>
      <Text style={styles.p}>Join a supportive community for women+ in technology</Text>
      <TextInput
        style={styles.input}
        placeholder="username"
        placeholderTextColor="#878a8f"
        keyboardAppearance="light"
        autoCapitalize="none"
        value={user}
        onChangeText={setUser}
      />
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
        keyboardType="password"
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        placeholderTextColor="#878a8f"
        keyboardAppearance="light"
        autoCapitalize="none"
        keyboardType="password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      <Pressable onPress={handleLogin}>
        <Text style={styles.button}>Sign Up</Text>
      </Pressable>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <View style={styles.loginPrompt}>
        <Text style={styles.loginPromptText}>Already have an account? </Text>
        <Link href="/" asChild>
          <Pressable>
            <Text style={styles.loginLink}>Log in</Text>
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
    padding: 0,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    marginBottom: 20,
    alignSelf: 'center',
    color: '#090101',
  },
  p: {
    fontSize: 14, 
    fontWeight: '400',
    marginBottom: 20,
    alignSelf: 'center',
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
    color: '#090101',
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
  loginPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginPromptText: {
    fontSize: 14,
    color: '#878a8f',
  },
  loginLink: {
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
