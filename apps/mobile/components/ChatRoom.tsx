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
  Keyboard,
  TouchableWithoutFeedback,
  Image,
  ScrollView,
} from "react-native";
import { useChatContext } from "stream-chat-expo";
import { withUniwind } from "uniwind";
import { Channel as StreamChannel, MessageResponse, Attachment } from "stream-chat";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

const StyledView = withUniwind(View);
const StyledSafeAreaView = withUniwind(SafeAreaView);
const StyledText = withUniwind(Text);
const StyledTouchableOpacity = withUniwind(TouchableOpacity);
const StyledTextInput = withUniwind(TextInput);

interface ChatRoomProps {
  channel: StreamChannel;
  onBack: () => void;
}

export function ChatRoom({ channel, onBack }: ChatRoomProps) {
   const { client } = useChatContext();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [inputText, setInputText] = useState("");
  const [attachments, setAttachments] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // We estimate the header height from ChatScreen (py-2 + text-lg)
  // On iOS, KeyboardAvoidingView needs this offset to account for elements that DON'T move
  const headerHeight = 60;
  const keyboardVerticalOffset = Platform.OS === 'ios' ? headerHeight + insets.top : 0;

  useEffect(() => {
    let isMounted = true;

    const initChannel = async () => {
      try {
        await channel.watch();
        if (isMounted) {
          // Initial messages are available in channel.state.messages
          setMessages([...(channel.state.messages as any)].reverse());
          setLoading(false);
          // Mark as read on mount
          await channel.markRead();
        }
      } catch (err) {
        console.error("Error watching channel:", err);
      }
    };

    initChannel();

    // Listeners for real-time updates
    const handleNewMessage = async (event: any) => {
      if (event.message && isMounted) {
        setMessages((prev) => [event.message, ...prev]);
        // Mark as read when a new message arrives
        await channel.markRead();
      }
    };

    const handleMessageUpdate = (event: any) => {
      if (event.message && isMounted) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === event.message.id ? event.message : msg,
          ),
        );
      }
    };

    const handleMessageDelete = (event: any) => {
      if (event.message && isMounted) {
        setMessages((prev) =>
          prev.filter((msg) => msg.id !== event.message.id),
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

  const pickImage = async () => {
    setIsMenuOpen(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setAttachments((prev) => [...prev, ...result.assets]);
    }
  };

  const pickVideo = async () => {
    setIsMenuOpen(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setAttachments((prev) => [...prev, ...result.assets]);
    }
  };

  const takePhoto = async () => {
    setIsMenuOpen(false);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled) {
      setAttachments((prev) => [...prev, ...result.assets]);
    }
  };

  const recordVideo = async () => {
    setIsMenuOpen(false);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['videos'],
      quality: 0.8,
    });
    if (!result.canceled) {
      setAttachments((prev) => [...prev, ...result.assets]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const sendMessage = async () => {
    if (!inputText.trim() && attachments.length === 0) return;
    const text = inputText;
    const currentAttachments = [...attachments];
    
    setInputText("");
    setAttachments([]);
    setIsUploading(true);

    try {
      const uploadedAttachments: Attachment[] = [];

      for (const asset of currentAttachments) {
        const isImage = asset.type === 'image';
        const response = isImage 
          ? await channel.sendImage(asset.uri, undefined, asset.mimeType)
          : await channel.sendFile(asset.uri, undefined, asset.mimeType);
        
        uploadedAttachments.push({
          type: isImage ? 'image' : 'video',
          image_url: isImage ? response.file : undefined,
          asset_url: !isImage ? response.file : undefined,
          thumb_url: isImage ? response.file : undefined,
          title: asset.fileName || 'file',
        });
      }

      await channel.sendMessage({ 
        text, 
        attachments: uploadedAttachments.length > 0 ? uploadedAttachments : undefined 
      });
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const formatDateHeader = (dateString?: string | Date) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const renderMessage = ({ item, index }: { item: MessageResponse; index: number }) => {
    const isMe = item.user?.id === client.userID;
    const currentDate = new Date(item.created_at || Date.now()).toDateString();
    
    // Check if the previous (older) message has a different date
    // index + 1 is the next message logically, which is older in our inverted array
    const nextMessage = messages[index + 1];
    const nextDate = nextMessage 
      ? new Date(nextMessage.created_at || Date.now()).toDateString()
      : null;
    
    const showDateHeader = currentDate !== nextDate;

    return (
      <View key={item.id}>
        {showDateHeader && (
          <StyledView className="items-center my-6">
            <StyledView className="bg-muted/10 px-4 py-1.5 rounded-full border border-border/50">
              <StyledText className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                {formatDateHeader(item.created_at)}
              </StyledText>
            </StyledView>
          </StyledView>
        )}
        <StyledView
          className={`flex-row mb-4 px-4 ${isMe ? "justify-end" : "justify-start"}`}
        >
          <StyledView
            className={`max-w-[75%] rounded-2xl ${
               (item.text || (item.attachments && item.attachments.length === 0))
                ? (isMe ? "bg-primary rounded-tr-none p-3" : "bg-muted/50 rounded-tl-none p-3")
                : "bg-transparent p-0"
            }`}
          >
           
            {item.text ? (
              <StyledText
                className={`${isMe ? "text-primary-foreground" : "text-foreground"} text-sm leading-5`}
              >
                {item.text}
              </StyledText>
            ) : null}
            
            {item.attachments?.map((at, i) => (
              <View key={i} className={`${item.text ? 'mt-2' : 'mt-0'} rounded-lg overflow-hidden`}>
                {at.type === 'image' && (
                  <Image 
                    source={{ uri: at.image_url || at.thumb_url }} 
                    style={{ width: 220, height: 160, borderRadius: 12 }}
                    resizeMode="cover"
                  />
                )}
                {at.type === 'video' && (
                  <View className="bg-black/20 w-[220px] h-[160px] items-center justify-center rounded-lg">
                     <Ionicons name="play-circle" size={48} color="white" />
                     <StyledText className="text-white/60 text-[10px] mt-1">{at.title}</StyledText>
                  </View>
                )}
              </View>
            ))}
            
            {(item.text || item.attachments?.length) ? (
              <StyledText
                className={`text-[9px] mt-1 text-right ${
                  isMe 
                    ? (item.text ? "text-primary-foreground/60" : "text-muted-foreground") 
                    : "text-muted-foreground"
                }`}
              >
                {new Date(item.created_at || Date.now()).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </StyledText>
            ) : null}
          </StyledView>
        </StyledView>
      </View>
    );
  };

  if (loading) {
    return (
      <StyledSafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#0000ff" />
        <StyledText className="mt-4 text-muted-foreground">
          Loading messages...
        </StyledText>
      </StyledSafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "padding"}
      keyboardVerticalOffset={keyboardVerticalOffset}
      style={{ flex: 1 }}
    >
        <View style={{ flex: 1 }}>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            inverted
            contentContainerStyle={{ paddingVertical: 20 }}
            keyboardShouldPersistTaps="handled"
          />
        </View>

       <View>
        {isMenuOpen && (
          <StyledView 
            className="absolute bottom-full left-4 mb-2 bg-card border border-border rounded-3xl p-2 shadow-2xl flex-row gap-2"
          >
            {[
              { icon: "🖼️", label: "Image", action: pickImage },
              { icon: "🎥", label: "Video", action: pickVideo },
              { icon: "📸", label: "Camera", action: takePhoto },
              { icon: "📹", label: "Record", action: recordVideo },
            ].map((opt, i) => (
              <StyledTouchableOpacity 
                key={i} 
                onPress={opt.action}
                className="items-center justify-center w-14 h-14 bg-muted/20 rounded-2xl"
              >
                <StyledText className="text-xl">{opt.icon}</StyledText>
                <StyledText className="text-[8px] font-bold text-muted-foreground uppercase mt-0.5">{opt.label}</StyledText>
              </StyledTouchableOpacity>
            ))}
          </StyledView>
        )}

        {attachments.length > 0 && (
          <View className="bg-card border-t border-border px-4 py-3">
             <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {attachments.map((asset, i) => (
                  <View key={i} className="mr-3 relative">
                     <Image 
                        source={{ uri: asset.uri }} 
                        style={{ width: 60, height: 60, borderRadius: 12 }} 
                     />
                     <StyledTouchableOpacity 
                        onPress={() => removeAttachment(i)}
                        className="absolute -top-1 -right-1 bg-destructive w-5 h-5 rounded-full items-center justify-center border-2 border-card"
                     >
                        <StyledText className="text-[10px] text-white font-bold leading-none">×</StyledText>
                     </StyledTouchableOpacity>
                  </View>
                ))}
             </ScrollView>
          </View>
        )}

         <StyledView className="px-4 py-3 bg-card border-t border-border flex-row items-center gap-2">
          <StyledTouchableOpacity 
            onPress={() => setIsMenuOpen(!isMenuOpen)}
            className="w-8 h-8 items-center justify-center"
          >
            <Ionicons name="add" size={28} color="#94a3b8" />
          </StyledTouchableOpacity>

          <StyledView className="flex-1 bg-muted/20 rounded-full flex-row items-center px-3">
             <TouchableOpacity className="p-1">
                <Ionicons name="happy-outline" size={24} color="#94a3b8" />
             </TouchableOpacity>
             
             <StyledTextInput
               value={inputText}
               onChangeText={setInputText}
               placeholder="Type a message..."
               placeholderTextColor="#94a3b8"
               className="flex-1 px-2 py-2.5 text-foreground text-sm"
               multiline
             />

             <TouchableOpacity className="p-1">
                <Ionicons name="mic-outline" size={24} color="#94a3b8" />
             </TouchableOpacity>
          </StyledView>

          {(inputText.trim() || attachments.length > 0) && (
            <StyledTouchableOpacity
              onPress={sendMessage}
              disabled={isUploading}
              className="w-10 h-10 rounded-full bg-primary items-center justify-center"
            >
              {isUploading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Ionicons name="arrow-up" size={22} color="white" />
              )}
            </StyledTouchableOpacity>
          )}
        </StyledView>
      </View>
    </KeyboardAvoidingView>
  );
}
