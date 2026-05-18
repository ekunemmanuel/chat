import "dotenv/config";
import { ExpoConfig, ConfigContext } from "expo/config";
import path from "path";
import dotenv from "dotenv";

// Load global .env file
dotenv.config({ path: path.join(__dirname, "../../.env") });

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name || "Chat",
  slug: config.slug || "chat",
  plugins: [
    "expo-secure-store",
    [
      "expo-audio",
      {
        microphonePermission:
          "$(PRODUCT_NAME) would like to use your microphone for voice recording.",
      },
    ],
    [
      "expo-video",
      {
        supportsBackgroundPlayback: true,
        supportsPictureInPicture: true,
      },
    ],
    [
      "expo-image-picker",
      {
        cameraPermission:
          "$(PRODUCT_NAME) would like to use your camera to share image in a message.",
      },
    ],
    [
      "expo-media-library",
      {
        photosPermission:
          "$(PRODUCT_NAME) would like access to your photo gallery to share image in a message.",
        savePhotosPermission:
          "$(PRODUCT_NAME) would like to save photos to your photo gallery after downloading from a message.",
      },
    ],
  ],
});
