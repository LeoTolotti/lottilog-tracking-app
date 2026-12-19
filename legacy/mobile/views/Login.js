import React, { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  TextInput,
  TouchableOpacity,
  Image,
  Text,
  View,
} from "react-native";
import * as LocalAuthentication from "expo-local-authentication";
import { css } from "../assets/css/Css";
import { getSession, post, saveSession } from "../services/api";

export default function Login({ navigation }) {
  const [display, setDisplay] = useState("none");
  const [user, setUser] = useState(null);
  const [password, setPassword] = useState(null);
  const [login, setLogin] = useState(false);

  useEffect(() => {
    verifyLogin();
  }, []);

  useEffect(() => {
    if (login === true) {
      biometric();
    }
  }, [login]);
  //Verifica se já existe uma sessão salva (só o token, nunca a senha)
  async function verifyLogin() {
    const session = await getSession();
    if (session?.token) {
      setLogin(true);
    }
  }
  //Biometria
  async function biometric() {
    let compatible = await LocalAuthentication.hasHardwareAsync();
    if (compatible) {
      let biometricRecords = await LocalAuthentication.isEnrolledAsync();
      if (!biometricRecords) {
        alert("Biometria não cadastrada");
      } else {
        let result = await LocalAuthentication.authenticateAsync();
        if (result.success) {
          navigation.navigate("AreaRestrita");
        }
      }
    }
  }

  //Envio do formulário de login
  async function sendForm() {
    const response = await post("login", { name: user, password });
    if (!response.ok) {
      setDisplay("flex");
      setTimeout(() => {
        setDisplay("none");
      }, 5000);
    } else {
      await saveSession({ ...response.data.user, token: response.data.token });
      navigation.navigate("AreaRestrita");
    }
    setUser("");
    setPassword("");
  }
  return (
    //KeyboardAvoidingView não deixa o teclado subir em cima dos componentes
    <KeyboardAvoidingView style={[css.container, css.darkbg]}>
      <View style={css.login__logomarca}>
        <Image
          style={css.login__logomarca_img}
          source={require("../assets/img/logomarca.png")}
        />
      </View>
      <View>
        <Text style={css.login__msg(display)}>Usuário ou senha inválidos!</Text>
      </View>

      <View style={css.login__form}>
        <TextInput
          style={css.login__input}
          placeholder="Usuário:"
          value={user}
          onChangeText={(text) => setUser(text)}
        />
        <TextInput
          style={css.login__input}
          placeholder="Senha:"
          value={password}
          onChangeText={(text) => setPassword(text)}
          secureTextEntry={true}
        />
        <TouchableOpacity style={css.login__button} onPress={() => sendForm()}>
          <Text style={css.login__buttonText}>Entrar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
