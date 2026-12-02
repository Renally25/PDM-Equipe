import { StyleSheet } from "react-native";

export const colors = {
  background: "#DAD3C0",
  darkGreen: "#5B6B4C",
  cardBorder: "#3C4A34",
  cardBackground: "#DAD3C0",
  textDark: "#2B2B2B",
  white: "#FFFFFF",
  whiteFaded: "rgba(255,255,255,0.85)",
  frameBorder: "#000000",
  navGreen: "#3C4A34",
};

export const styles = StyleSheet.create({
  frame: {
    flex: 1,
    backgroundColor: colors.frameBorder,
    overflow: "hidden",
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 30,
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: "700",
    color: colors.textDark,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    borderRadius: 14,
    marginBottom: 14,
    paddingHorizontal: 16,
    paddingVertical: 18,
    backgroundColor: colors.cardBackground,
  },
  cardTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.textDark,
    lineHeight: 21,
  },
  cardSubtitle: {
    marginTop: 5,
    fontSize: 13,
    color: colors.darkGreen,
  },
  exerciseCard: {
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    borderRadius: 14,
    marginBottom: 12,
    overflow: "hidden",
    backgroundColor: colors.cardBackground,
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.darkGreen,
  },
  exerciseHeaderText: {
    flex: 1,
    marginRight: 12,
  },
  exerciseTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  exerciseDetails: {
    color: colors.whiteFaded,
    fontSize: 14,
  },
  exercisePanel: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  exerciseDescription: {
    color: colors.textDark,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  exerciseFields: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -5,
    marginTop: 4,
  },
  exerciseField: {
    flex: 1,
    minWidth: 86,
    marginHorizontal: 5,
    marginBottom: 12,
  },
  exerciseFieldLabel: {
    color: colors.textDark,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  exerciseInput: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 8,
    paddingHorizontal: 10,
    color: colors.textDark,
    backgroundColor: colors.white,
    fontSize: 15,
  },
  exerciseError: {
    color: "#9B1C1C",
    fontSize: 13,
    marginBottom: 10,
  },
  exerciseSuccess: {
    color: colors.darkGreen,
    fontSize: 13,
    marginBottom: 10,
  },
  saveButton: {
    alignItems: "center",
    borderRadius: 8,
    paddingVertical: 12,
    backgroundColor: colors.darkGreen,
  },
  saveButtonDisabled: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
  observacaoText: {
    fontSize: 14,
    color: colors.textDark,
    lineHeight: 20,
  },
  barraNavegacaoInferior: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    backgroundColor: colors.navGreen,
    paddingVertical: 16,
  },
  navIconWrapper: {
    padding: 6,
  },
});
