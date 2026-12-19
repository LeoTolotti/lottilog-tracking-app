import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  Button,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";
import MenuAreaRestrita from "../../assets/components/MenuAreaRestrita";
import { post } from "../../services/api";
import { css } from "../../assets/css/Css";

export default function Cadastro({ navigation }) {
  const address = config.origin;
  const [code, setCode] = useState(null);
  const [user, setUser] = useState(null);
  const [product, setProduct] = useState("");
  const [response, setResponse] = useState(null);

  useEffect(() => {
    getUser();
  }, []);

  useEffect(() => {
    randomCode();
    setProduct("");
  }, [response]);

  //Pegar o id do usuário
  async function getUser() {
    let response = await AsyncStorage.getItem("userData");
    let json = JSON.parse(response);
    setUser(json.id);
  }

  //Gerar um código randômico
  async function randomCode() {
    let result = "";
    let length = 20;
    let chars =
      "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let i = length; i > 0; --i)
      result += chars[Math.floor(Math.random() * chars.length)];
    setCode(result);
  }

  //Envio do formulário
  async function sendForm() {
    // The owner of the shipment comes from the token on the server
    const response = await post(
      "create",
      { code, product, local: address },
      { auth: true }
    );
    setResponse(response.data);
  }
  const confirmForm = () =>
    Alert.alert(
      "Confirmação de produto",
      "UserID: " +
        user +
        "\n\nCodígo: " +
        code +
        "\n\nProduto: " +
        product +
        "\n\nLocal: " +
        address +
        "\n",
      [
        {
          text: "Cancel",
          onPress: () => null,
          style: "cancel",
        },
        { text: "OK", onPress: () => sendForm() },
      ]
    );
  //Compartilhar o QRCode
  async function shareQR() {
    const image = config.urlRoot + "img/code.png";
    FileSystem.downloadAsync(image, FileSystem.documentDirectory + ".png").then(
      ({ uri }) => {
        Sharing.shareAsync(uri);
      }
    );
    await Sharing.shareAsync();
  }
  return (
    <View style={[css.container, css.containerTop]}>
      <MenuAreaRestrita title="Cadastro" navigation={navigation} />
      {response && (
        <View>
          <Image source={{ uri: response, height: 180, width: 180 }} />
          <Button title="Compartilhar" onPress={() => shareQR()} />
        </View>
      )}
      <View style={css.login__input}>
        <TextInput
          value={product}
          placeholder="Nome do Produto:"
          onChangeText={(text) => setProduct(text)}
          style={css.login__input}
        />
      </View>

      <TouchableOpacity style={css.login__button} onPress={confirmForm}>
        <Text style={css.login__buttonText}>Cadastrar</Text>
      </TouchableOpacity>
    </View>
  );
}
