import React, { useState } from "react";
import {
  Channel,
  ChannelList,
  MessageInput,
  MessageList,
  useChatContext,
} from "stream-chat-expo";
import { View, Text, TouchableOpacity } from "react-native";
import { withUniwind } from "uniwind";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthActions } from "@chat/convex/react";
import { NewChatModal } from "./NewChatModal";

import { ChatRoom } from "./ChatRoom";

const StyledSafeAreaView = withUniwind(SafeAreaView);
const StyledView = withUniwind(View);
const StyledText = withUniwind(Text);
const StyledTouchableOpacity = withUniwind(TouchableOpacity);

export function ChatScreen() {
  const { client } = useChatContext();
  const { signOut } = useAuthActions();
  const [channel, setChannel] = useState<any>(null);
  const [showNewChat, setShowNewChat] = useState(false);

  const filters = { members: { $in: [client.userID!] } };
  const sort: any = { last_message_at: -1 };

  if (channel) {
    return (
      <StyledSafeAreaView className="flex-1 bg-background">
        <StyledView className="flex-none flex-row items-center justify-between px-4 py-2 border-b border-border bg-card">
          <StyledTouchableOpacity
            onPress={() => setChannel(null)}
            className="bg-muted/10 p-2 rounded-xl"
          >
            <StyledText className="text-primary font-bold">← Back</StyledText>
          </StyledTouchableOpacity>
          <StyledText className="font-bold text-lg text-foreground flex-1 text-center">
            {channel.data?.name || "Chat"}
          </StyledText>
          <StyledView className="w-12" />
        </StyledView>

        <ChatRoom channel={channel} onBack={() => setChannel(null)} />
      </StyledSafeAreaView>
    );
  }

  return (
    <StyledSafeAreaView className="flex-1 bg-background">
      <StyledView className="px-6 py-4 flex-row justify-between items-center bg-card border-b border-border">
        <StyledView>
          <StyledText className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">
            Stream Chat
          </StyledText>
          <StyledText className="text-3xl font-black text-primary tracking-tighter uppercase">
            Conversations
          </StyledText>
        </StyledView>
        <StyledView className="flex-row gap-2">
          <StyledTouchableOpacity
            onPress={() => signOut()}
            className="bg-muted/30 px-4 py-3 rounded-2xl"
          >
            <StyledText className="text-muted-foreground font-bold">
              Logout
            </StyledText>
          </StyledTouchableOpacity>
        </StyledView>
      </StyledView>

      <ChannelList
        filters={filters}
        sort={sort}
        onSelect={(ch) => setChannel(ch)}
      />

      <NewChatModal
        visible={showNewChat}
        onClose={() => setShowNewChat(false)}
        onSelectChannel={(ch) => setChannel(ch)}
      />

      <StyledTouchableOpacity
        onPress={() => setShowNewChat(true)}
        className="absolute bottom-16 right-6 w-16 h-16 bg-primary rounded-full items-center justify-center shadow-2xl shadow-primary/40 elevation-8"
      >
        <StyledText className="text-white text-3xl font-light">+</StyledText>
      </StyledTouchableOpacity>
    </StyledSafeAreaView>
  );
}
