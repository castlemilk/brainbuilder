import { PreferencesProvider } from "./src/settings/Preferences";
import MobileApp from "./src/MobileApp";
import { NativeDesignSystem } from "./src/design/DesignSystem";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function App() {
  return process.env.EXPO_PUBLIC_DESIGN_SYSTEM === "1" ? <SafeAreaProvider><PreferencesProvider><NativeDesignSystem /></PreferencesProvider></SafeAreaProvider> : <MobileApp />;
}
