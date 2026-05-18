import React, { useEffect, useMemo } from "react";
import { useConvexAuth, useAction, useQuery } from "@chat/convex/react";
import { api } from "@chat/convex";
import { StreamChat } from "stream-chat";
import { Chat, OverlayProvider } from "stream-chat-expo";
import { ActivityIndicator, View } from "react-native";
import { withUniwind } from "uniwind";
import { SafeAreaView } from "react-native-safe-area-context";

const StyledSafeAreaView = withUniwind(SafeAreaView);

/**
 * Manages the Stream Chat client connection lifecycle, synchronized with Convex Auth.
 */
export const StreamChatProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { isAuthenticated, isLoading: isAuthLoading } = useConvexAuth();
  const getStreamToken = useAction(api.stream.getStreamToken);
  const user = useQuery(api.users.viewer);
  const [isChatReady, setIsChatReady] = React.useState(false);

  // Initialize the client once
  const client = useMemo(
    () => StreamChat.getInstance(process.env.EXPO_PUBLIC_STREAM_API_KEY!),
    [],
  );

  useEffect(() => {
    let isMounted = true;

    const connectUser = async () => {
      // 1. If not authenticated, ensure we are disconnected and reset state
      if (!isAuthenticated) {
        setIsChatReady(false);
        if (client.userID) await client.disconnectUser();
        return;
      }

      // 2. Wait for user data
      if (!user) {
        setIsChatReady(false);
        return;
      }

      // 3. If already connected with the correct user, we are ready
      if (client.userID === user._id) {
        setIsChatReady(true);
        return;
      }

      // 4. If we reach here, we need to connect (or switch users)
      try {
        // Prevent children from rendering while we connect
        setIsChatReady(false);

        const token = await getStreamToken();

        if (isMounted) {
          await client.connectUser(
            {
              id: user._id,
              name: user.name,
              image: user.image,
            },
            token,
          );
          if (isMounted) setIsChatReady(true);
        }
      } catch (error) {
        console.error("Failed to connect Stream user:", error);
      }
    };

    connectUser();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?._id, getStreamToken, client]);

  // Show loading while authenticating OR while connecting to Stream
  if (isAuthLoading || (isAuthenticated && !isChatReady)) {
    return (
      <StyledSafeAreaView className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" color="#4F46E5" />
      </StyledSafeAreaView>
    );
  }

  // If not authenticated, we just render children (which will be the AuthScreen)
  // If authenticated and ready, we render the Chat Provider
  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <OverlayProvider>
      <Chat client={client}>{children}</Chat>
    </OverlayProvider>
  );
};
