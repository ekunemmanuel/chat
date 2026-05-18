import React, { useState } from "react";
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useAuthActions } from "@chat/convex/react";
import { withUniwind } from "uniwind";
import { SafeAreaView } from "react-native-safe-area-context";

const StyledSafeAreaView = withUniwind(SafeAreaView);
const StyledView = withUniwind(View);
const StyledText = withUniwind(Text);
const StyledTextInput = withUniwind(TextInput);
const StyledTouchableOpacity = withUniwind(TouchableOpacity);

export function AuthScreen() {
  const { signIn } = useAuthActions();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const [showPassword, setShowPassword] = useState(false);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await signIn("password", { email, password, flow: "signIn" });
      } else {
        if (!name) {
          Alert.alert("Error", "Please enter your name");
          setLoading(false);
          return;
        }
        // Signup uses signIn with flow: "signUp"
        await signIn("password", { email, password, name, flow: "signUp" });
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert("Authentication Error", error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledSafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <StyledView className="flex-1 px-8 justify-center">
          <StyledView className="mb-10 items-center">
             <StyledView className="w-20 h-20 bg-primary rounded-3xl justify-center items-center mb-6 shadow-xl shadow-primary/20">
                <StyledText className="text-primary-foreground text-4xl font-black">C</StyledText>
             </StyledView>
            <StyledText className="text-3xl font-bold text-foreground tracking-tight">
              {isLogin ? "Welcome Back" : "Create Account"}
            </StyledText>
            <StyledText className="text-muted-foreground mt-2 font-medium text-center">
              {isLogin 
                ? "Sign in to continue your conversations" 
                : "Join the community and start chatting"}
            </StyledText>
          </StyledView>

          <StyledView className="gap-4">
            {!isLogin && (
              <StyledView>
                <StyledText className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1.5 ml-1">Name</StyledText>
                <StyledTextInput
                  className="bg-muted/30 border border-border rounded-2xl px-5 py-4 text-foreground font-medium"
                  placeholder="John Doe"
                  value={name}
                  onChangeText={setName}
                />
              </StyledView>
            )}

            <StyledView>
               <StyledText className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1.5 ml-1">Email</StyledText>
               <StyledTextInput
                className="bg-muted/30 border border-border rounded-2xl px-5 py-4 text-foreground font-medium"
                placeholder="email@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </StyledView>

            <StyledView>
              <StyledText className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1.5 ml-1">Password</StyledText>
              <StyledView className="relative">
                <StyledTextInput
                  className="bg-muted/30 border border-border rounded-2xl px-5 py-4 text-foreground font-medium pr-14"
                  placeholder="••••••••"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <StyledTouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-4"
                >
                  <StyledText className="text-primary font-bold text-xs uppercase">
                    {showPassword ? "Hide" : "Show"}
                  </StyledText>
                </StyledTouchableOpacity>
              </StyledView>
            </StyledView>


            <StyledTouchableOpacity
              className={`bg-primary h-16 rounded-2xl justify-center items-center mt-4 shadow-lg shadow-primary/30 ${loading ? 'opacity-70' : ''}`}
              onPress={handleAuth}
              disabled={loading}
            >
              <StyledText className="text-primary-foreground font-bold text-lg">
                {loading ? "Please wait..." : isLogin ? "Sign In" : "Sign Up"}
              </StyledText>
            </StyledTouchableOpacity>

            <StyledTouchableOpacity
              className="mt-6 items-center"
              onPress={() => setIsLogin(!isLogin)}
            >
              <StyledText className="text-muted-foreground font-medium">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <StyledText className="text-primary font-bold">
                  {isLogin ? "Sign Up" : "Sign In"}
                </StyledText>
              </StyledText>
            </StyledTouchableOpacity>
          </StyledView>
        </StyledView>
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
