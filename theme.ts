// Valkryia design tokens — taken from the design canvas (blush, plum ink, chrome).
import { Platform } from "react-native";

export const colors = {
  bg: "#FBF6F7",
  bgTop: "#FCEDF2",
  card: "#FFFFFF",
  ink: "#3A2433",
  inkStrong: "#2A1724",
  soft: "#6B5262",
  muted: "#8C6B7E",
  faint: "#B9A3B0",
  line: "#F1E4E9",
  rose: "#C9587F",
  roseSoft: "#FBE1E9",
  roseText: "#7A2448",
  blush: "#F2A9BE",
  coral: "#FF8F7E",
  green: "#2E7D5B",
  greenSoft: "#EAF5EF",
  danger: "#B3324F",
  segBg: "#F3E9ED",
  plum: ["#6B2D55", "#3A1736", "#241020"] as const,
  chrome: ["#FFFFFF", "#EFEAF0", "#DAD3DC", "#F6F3F7"] as const,
  chromeEdge: "#BFB5C2",
};

export const fonts = {
  display: "BricolageGrotesque_600SemiBold",
  displayBold: "BricolageGrotesque_700Bold",
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extrabold: "Manrope_800ExtraBold",
};

export const space = { xs: 6, sm: 10, md: 14, lg: 20, xl: 24, xxl: 32 };
export const radius = { sm: 14, md: 18, lg: 24, pill: 999 };

export const shadow = Platform.select({
  web: { boxShadow: "0 1px 2px rgba(58,36,51,0.04), 0 10px 28px rgba(58,36,51,0.06)" } as object,
  default: {
    shadowColor: "#3A2433",
    shadowOpacity: 0.07,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
})!;
