import React, { useState, useEffect } from "react";
import { Text, View, Button, TextInput, TouchableOpacity } from "react-native";
import { BarCodeScanner } from "expo-barcode-scanner";
import { css } from "../../assets/css/Css";
import MenuAreaRestrita from "../../assets/components/MenuAreaRestrita";
import config from "../../config/app";
import { post } from "../../services/api";
import * as Location from "expo-location";
import Geocoder from "react-native-geocoding";

export default function Edicao({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [displayQR, setDisplayQR] = useState("flex");
  const [displayForm, setDisplayForm] = useState("none");
  const [code, setCode] = useState(null);
  const [product, setProduct] = useState(null);
  const [localization, setLocalization] = useState(null);
  const [response, setResponse] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
      }
    })();
  });
  //Leitura do código QR
  async function handleBarCodeScanned({ type, data }) {
    setScanned(true);
    setDisplayQR("none");
    setDisplayForm("flex");
    setCode(data);
    await getLocation();
    await searchProduct(data);
  }
  //Procura do Produto
  async function searchProduct(codigo) {
    const response = await post("searchProduct", { code: codigo }, { auth: true });
    if (response.ok) {
      setProduct(response.data.Products[0].name);
    } else {
      setResponse("Produto não encontrado");
    }
  }

  //Nova leitura do QRCode
  async function readAgain() {
    setScanned(false);
    setDisplayQR("flex");
    setDisplayForm("none");
    setCode(null);
    setProduct(null);
    setLocalization(null);
  }

  //Retorna a posição e endereço do usuário
  async function getLocation() {
    let location = await Location.getCurrentPositionAsync({});
    Geocoder.init(config.geocodingAPI);
    Geocoder.from(location.coords.latitude, location.coords.longitude)
      .then((json) => {
        let number = json.results[0].address_components[0].short_name;
        let street = json.results[0].address_components[1].short_name;
        setLocalization(`${street} - ${number}`);
      })
      .catch((error) => console.warn(error));
  }

  //Envia o formulário com os dados para edição
  async function sendForm() {
    const response = await post(
      "update",
      { code, product, local: localization },
      { auth: true }
    );
    setResponse(response.ok ? response.data : "Erro ao atualizar o produto");
  }
  return (
    <View style={[css.container, css.containerTop]}>
      <MenuAreaRestrita title="Edição" navigation={navigation} />
      <BarCodeScanner
        onBarCodeScanned={
          scanned ? undefined : (value) => handleBarCodeScanned(value)
        }
        style={css.qr__code(displayQR)}
      />
      <View style={css.qr__form(displayForm)}>


 
        <Text>{response}</Text>
        <Text>Código do Produto: {code}</Text>

        <View style={css.login__input}>
          <TextInput
            placeholder="Nome do Produto:"
            onChangeText={(text) => setProduct(text)}
            value={product}
          />
        </View>

        <View style={css.login__input}>
          <TextInput
            placeholder="Localização do Produto:"
            onChangeText={(text) => setLocalization(text)}
            value={localization}
          />
        </View>

        <TouchableOpacity style={css.login__button} onPress={() => sendForm()}>
          <Text>Atualizar</Text>
        </TouchableOpacity>
      </View>
      {scanned && (
        <View style={css.container}>
          <TouchableOpacity
            style={css.login__button}
            onPress={() => readAgain()}
          >
            <Text>Escanear Novamente</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
