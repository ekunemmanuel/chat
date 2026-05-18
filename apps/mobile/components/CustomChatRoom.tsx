import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useChatContext } from "stream-chat-expo";
import { withUniwind } from "uniwind";
import { Channel as StreamChannel, MessageResponse } from "stream-chat";
import { SafeAreaView } from "react-native-safe-area-context";

const StyledView = withUniwind(View);
const StyledSafeAreaView = withUniwind(SafeAreaView);
const StyledText = withUniwind(Text);
const StyledTouchableOpacity = withUniwind(TouchableOpacity);
const StyledTextInput = withUniwind(TextInput);

interface CustomChatRoomProps {
  channel: StreamChannel;
  onBack: () => void;
}

export function CustomChatRoom({ channel, onBack }: CustomChatRoomProps) {
  const { client } = useChatContext();
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    let isMounted = true;

    const initChannel = async () => {
      try {
        await channel.watch();
        if (isMounted) {
          // Initial messages are available in channel.state.messages
          // We cast to any to handle the type mismatch between LocalMessage and MessageResponse
          setMessages([...(channel.state.messages as any)].reverse());
          setLoading(false);
        }
      } catch (err) {
        console.error("Error watching channel:", err);
      }
    };

    initChannel();

    // Listeners for real-time updates
    const handleNewMessage = (event: any) => {
      if (event.message && isMounted) {
        setMessages((prev) => [event.message, ...prev]);
      }
    };

    const handleMessageUpdate = (event: any) => {
        if (event.message && isMounted) {
            setMessages((prev) => 
                prev.map((msg) => msg.id === event.message.id ? event.message : msg)
            );
        }
    };

    const handleMessageDelete = (event: any) => {
        if (event.message && isMounted) {
            setMessages((prev) => 
                prev.filter((msg) => msg.id !== event.message.id)
            );
        }
    };

    const listeners = [
        channel.on("message.new", handleNewMessage),
        channel.on("message.updated", handleMessageUpdate),
        channel.on("message.deleted", handleMessageDelete),
    ];

    return () => {
      isMounted = false;
      listeners.forEach((l) => l.unsubscribe());
    };
  }, [channel]);

  const sendMessage = async () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");
    try {
      await channel.sendMessage({ text });
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const renderMessage = ({ item }: { item: MessageResponse }) => {
    const isMe = item.user?.id === client.userID;
    
    return (
      <StyledView 
        className={`flex-row mb-4 px-4 ${isMe ? "justify-end" : "justify-start"}`}
        key={item.id}
      >
        {!isMe && (
           <StyledView className="w-8 h-8 rounded-full bg-muted mr-2 items-center justify-center">
             <StyledText className="text-[10px] font-bold text-muted-foreground uppercase">
               {item.user?.name?.[0] || "?"}
             </StyledText>
           </StyledView>
        )}
        <StyledView 
          className={`max-w-[75%] p-3 rounded-2xl ${
            isMe 
              ? "bg-primary rounded-tr-none" 
              : "bg-muted/20 rounded-tl-none"
          }`}
        >
          {!isMe && (
            <StyledText className="text-[10px] font-bold text-primary mb-1">
                {item.user?.name || "User"}
            </StyledText>
          )}
          <StyledText className={`${isMe ? "text-primary-foreground" : "text-foreground"} text-sm leading-5`}>
            {item.text}
          </StyledText>
          <StyledText className={`text-[9px] mt-1 text-right ${isMe ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
             {new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </StyledText>
        </StyledView>
      </StyledView>
    );
  };

  if (loading) {
    return (
      <StyledSafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#0000ff" />
        <StyledText className="mt-4 text-muted-foreground">Loading messages...</StyledText>
      </StyledSafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      className="flex-1 bg-background"
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        inverted
        contentContainerStyle={{ paddingVertical: 20 }}
        ListFooterComponent={() => (
           <StyledView className="items-center py-6">
              <StyledText className="text-muted-foreground text-xs font-bold uppercase tracking-widest">
                Start of conversation
              </StyledText>
           </StyledView>
        )}
      />

      <StyledView className="p-4 bg-card border-t border-border flex-row items-center gap-3">
        <StyledTextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          placeholderTextColor="#94a3b8"
          className="flex-1 bg-muted/20 px-4 py-3 rounded-2xl text-foreground text-sm"
          multiline
        />
        <StyledTouchableOpacity 
          onPress={sendMessage}
          disabled={!inputText.trim()}
          className={`w-12 h-12 rounded-2xl items-center justify-center ${
            inputText.trim() ? "bg-primary" : "bg-muted"
          }`}
        >
           <StyledText className="text-white font-bold ml-0.5 mt-0.5">➔</StyledText>
        </StyledTouchableOpacity>
      </StyledView>
    </KeyboardAvoidingView>
  );
}
