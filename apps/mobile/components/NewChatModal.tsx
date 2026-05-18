import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@chat/convex/react";
import { api } from "@chat/convex";
import { useChatContext } from "stream-chat-expo";
import { withUniwind } from "uniwind";
import { SafeAreaView } from "react-native-safe-area-context";

const StyledSafeAreaView = withUniwind(SafeAreaView);
const StyledView = withUniwind(View);
const StyledText = withUniwind(Text);
const StyledTouchableOpacity = withUniwind(TouchableOpacity);

interface NewChatModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectChannel: (channel: any) => void;
}

export function NewChatModal({ visible, onClose, onSelectChannel }: NewChatModalProps) {
  const users = useQuery(api.users.listOthers);
  const { client } = useChatContext();

  const startConversation = async (otherUser: any) => {
    try {
      const channel = client.channel("messaging", {
        members: [client.userID!, otherUser._id],
      });
      await channel.watch();
      onSelectChannel(channel);
      onClose();
    } catch (error) {
      console.error("Error starting conversation:", error);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <StyledSafeAreaView className="flex-1 bg-background">
        <StyledView className="px-6 py-4 flex-row justify-between items-center border-b border-border bg-card">
          <StyledText className="text-xl font-bold text-foreground">New Conversation</StyledText>
          <StyledTouchableOpacity onPress={onClose} className="p-2">
            <StyledText className="text-primary font-bold">Cancel</StyledText>
          </StyledTouchableOpacity>
        </StyledView>

        {!users ? (
          <StyledView className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#4F46E5" />
          </StyledView>
        ) : users.length === 0 ? (
          <StyledView className="flex-1 justify-center items-center px-10">
            <StyledText className="text-muted-foreground text-center font-medium">
              No other users found yet. Invite some friends to start chatting!
            </StyledText>
          </StyledView>
        ) : (
          <FlatList
            data={users}
            keyExtractor={(item) => item._id}
            contentContainerStyle={{ padding: 16 }}
            renderItem={({ item }) => (
              <StyledTouchableOpacity
                onPress={() => startConversation(item)}
                className="bg-muted/20 mb-3 p-4 rounded-2xl flex-row items-center border border-border/50"
              >
                <StyledView className="w-12 h-12 bg-primary rounded-full justify-center items-center shadow-sm">
                  <StyledText className="text-primary-foreground font-black text-lg">
                    {item.name?.charAt(0).toUpperCase()}
                  </StyledText>
                </StyledView>
                <StyledView className="ml-4 flex-1">
                  <StyledText className="text-foreground font-bold text-lg">{item.name}</StyledText>
                  <StyledText className="text-muted-foreground text-sm font-medium">{item.email}</StyledText>
                </StyledView>
                <StyledText className="text-primary font-black text-xl">→</StyledText>
              </StyledTouchableOpacity>
            )}
          />
        )}
      </StyledSafeAreaView>
    </Modal>
  );
}
