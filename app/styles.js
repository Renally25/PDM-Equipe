import { StyleSheet } from "react-native";

export default StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "#D5CDB8",
  },
  scrollContent: {
    paddingVertical: 30,
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#D5CDB8",
  },
  titulo: {
    fontSize: 32,
    color: "#656C47",
  },
  subtitle: {
    fontSize: 20,
    color: "#847752",
    margin: 10,
  },
  texto: {
    fontSize: 18,
    color: "#847752",
    marginTop: 20,
    alignSelf: "flex-start",
    marginLeft: "10%",
  },
  textoOblivio: {
    fontSize: 16,
    color: "#847752",
    opacity: 0.8,
    marginTop: 5,
    marginBottom: 15,
    textDecorationLine: "underline",
  },
  recuperacaoMensagem: {
    color: "#3B4231",
    fontSize: 14,
    marginHorizontal: "10%",
    marginBottom: 12,
    textAlign: "center",
  },
  recuperacaoErro: {
    color: "#A12622",
  },
  recuperacaoButtonDisabled: {
    opacity: 0.5,
  },
  inputarea: {
    width: "80%",
    backgroundColor: "#3B4231",
    color: "#fafafa",
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    border: "none",
  },
  passwordContainer: {
    width: "80%",
    position: "relative",
  },
  passwordInput: {
    width: "100%",
    paddingRight: 48,
  },
  eyeButton: {
    position: "absolute",
    right: 10,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    width: 32,
  },
  button: {
    backgroundColor: "#656C47",
    padding: 12,
    borderRadius: 20,
    paddingHorizontal: 50,
    marginTop: 20,
  },
  textbutton: {
    color: "#D5CDB8",
    fontSize: 20,
    fontWeight: "bold",
  },
});
