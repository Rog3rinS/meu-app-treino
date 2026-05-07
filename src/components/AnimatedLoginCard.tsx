import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors } from '../theme/colors';

interface AnimatedLoginCardProps {
  isDark: boolean;
  email: string;
  password: string;
  showPassword: boolean;
  onEmailChange: (text: string) => void;
  onPasswordChange: (text: string) => void;
  onShowPasswordToggle: () => void;
  onLogin: () => void;
  onSignup: () => void;
  onGoogle: () => void;
  busy: boolean;
  accentColor: string;
}

export function AnimatedLoginCard({
  isDark,
  email,
  password,
  showPassword,
  onEmailChange,
  onPasswordChange,
  onShowPasswordToggle,
  onLogin,
  onSignup,
  onGoogle,
  busy,
  accentColor,
}: AnimatedLoginCardProps) {
  const colors = isDark ? Colors.dark : Colors.light;

  // Animações para o dumbbell
  const dumbellScale = React.useRef(new Animated.Value(1)).current;
  const dumbellRotate = React.useRef(new Animated.Value(0)).current;
  const pulseOpacity = React.useRef(new Animated.Value(1)).current;

  // Animar o dumbbell quando tiver email e password
  useEffect(() => {
    const isValid = email.trim().includes('@') && password.length >= 6;

    if (isValid) {
      // Animação de "levantada"
      Animated.sequence([
        Animated.parallel([
          Animated.timing(dumbellScale, {
            toValue: 1.2,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(dumbellRotate, {
            toValue: -15,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(dumbellScale, {
            toValue: 1,
            duration: 200,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(dumbellRotate, {
            toValue: 0,
            duration: 200,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      // Animar pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseOpacity, {
            toValue: 0.6,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      dumbellScale.setValue(1);
      dumbellRotate.setValue(0);
      pulseOpacity.setValue(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, password]);

  const rotateStyle = {
    transform: [
      {
        rotate: dumbellRotate.interpolate({
          inputRange: [-15, 0],
          outputRange: ['-15deg', '0deg'],
        }),
      },
    ],
  };

  const scaleStyle = {
    transform: [{ scale: dumbellScale }],
  };

  const pulseStyle = {
    opacity: pulseOpacity,
  };

  return (
    <View
      style={[styles.container, { backgroundColor: colors.cardBg, borderColor: colors.border }]}
    >
      {/* Dumbbell Animado */}
      <Animated.View
        style={[
          styles.iconContainer,
          { backgroundColor: accentColor + '15' },
          scaleStyle,
          rotateStyle,
        ]}
      >
        <Animated.View style={pulseStyle}>
          <MaterialIcons name="fitness-center" size={48} color={accentColor} />
        </Animated.View>
      </Animated.View>

      <Text style={[styles.title, { color: colors.text }]}>Entrar</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Acesse sua conta.</Text>

      {/* Email */}
      <View style={styles.inputContainer}>
        <View
          style={[
            styles.inputWrapper,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <MaterialIcons
            name="email"
            size={20}
            color={colors.textSecondary}
            style={styles.inputIcon}
          />
          <TextInput
            value={email}
            onChangeText={onEmailChange}
            placeholder="Seu e-mail"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            style={[styles.input, { color: colors.text }]}
          />
        </View>
      </View>

      {/* Senha */}
      <View style={styles.inputContainer}>
        <View
          style={[
            styles.inputWrapper,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <MaterialIcons
            name="lock"
            size={20}
            color={colors.textSecondary}
            style={styles.inputIcon}
          />
          <TextInput
            value={password}
            onChangeText={onPasswordChange}
            placeholder="Sua senha"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry={!showPassword}
            autoComplete="password"
            style={[styles.input, { color: colors.text }]}
          />
          <Pressable onPress={onShowPasswordToggle} style={styles.eyeBtn}>
            <MaterialIcons
              name={showPassword ? 'visibility' : 'visibility-off'}
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* Botão Entrar */}
      <Pressable
        onPress={onLogin}
        disabled={busy}
        style={[styles.button, { backgroundColor: accentColor, opacity: busy ? 0.6 : 1 }]}
      >
        <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
          {busy ? 'Entrando...' : 'Entrar'}
        </Text>
      </Pressable>

      {/* Divisor */}
      <View style={styles.dividerRow}>
        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        <Text style={[styles.dividerText, { color: colors.textSecondary }]}>ou</Text>
        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
      </View>

      {/* Google */}
      <Pressable
        onPress={onGoogle}
        disabled={busy}
        style={[styles.socialBtn, { borderColor: colors.border, opacity: busy ? 0.6 : 1 }]}
      >
        <MaterialIcons name="g-mobiledata" size={24} color={colors.text} />
        <Text style={[styles.socialText, { color: colors.text }]}>Continuar com Google</Text>
      </Pressable>

      {/* Link para cadastro */}
      <Pressable onPress={onSignup} disabled={busy} style={styles.loginLink}>
        <Text style={[styles.loginText, { color: colors.textSecondary }]}>
          Não tem uma conta?{' '}
          <Text style={{ color: accentColor, fontWeight: '700' }}>Criar conta</Text>
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },
  eyeBtn: {
    padding: 4,
  },
  button: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    fontWeight: '800',
    fontSize: 16,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 13,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
  },
  socialText: {
    fontWeight: '600',
    fontSize: 15,
  },
  loginLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
  },
});
