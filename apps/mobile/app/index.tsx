import React from "react";
import { useConvexAuth } from "@chat/convex/react";
import { AuthScreen } from "../components/AuthScreen";
import { ChatScreen } from "../components/ChatScreen";
import { ActivityIndicator } from "react-native";
import { withUniwind } from "uniwind";
import { SafeAreaView } from "react-native-safe-area-context";

const StyledSafeAreaView = withUniwind(SafeAreaView);

export default function Index() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  if (isLoading) {
    return (
      <StyledSafeAreaView className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" color="#4F46E5" />
      </StyledSafeAreaView>
    );
  }

  return isAuthenticated ? <ChatScreen /> : <AuthScreen />;
}

