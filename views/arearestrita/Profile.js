import React, { useState } from "react";
import { Text, View, TextInput, TouchableOpacity, Alert } from "react-native";
import { css } from "../../assets/css/Css";
import Icon from "react-native-vector-icons/FontAwesome";
import MenuAreaRestrita from "../../assets/components/MenuAreaRestrita";
import { post } from "../../services/api";

export default function Profile({ navigation }) {
  const [senhaAntiga, setSenhaAntiga] = useState(null);
  const [novaSenha, setNovaSenha] = useState(null);
  const [confNovaSenha, setConfNovaSenha] = useState(null);
  const [msg, setMsg] = useState(null);

  async function sendForm() {
    // The user comes from the token on the server, not from the request body
    const response = await post(
      "verifyPass",
      { senhaAntiga, novaSenha, confNovaSenha },
      { auth: true }
    );
    setMsg(response.data);
    setSenhaAntiga("");
    setNovaSenha("");
    setConfNovaSenha("");
  }

  return (
    <View style={[css.container, css.containerTop]}>
      <MenuAreaRestrita title="Perfil" navigation={navigation} />

      <View style={css.login__form}>
        <Text>{msg}</Text>
        <TextInput
          style={css.login__input}
          placeholder="Senha Antiga:"
          onChangeText={(text) => setSenhaAntiga(text)}
          value={senhaAntiga}
          secureTextEntry={true}
        />
        <TextInput
          style={css.login__input}
          placeholder="Nova Senha:"
          value={novaSenha}
          onChangeText={(text) => setNovaSenha(text)}
          secureTextEntry={true}
        />
        <TextInput
          style={css.login__input}
          placeholder="Confirmação da Nova Senha:"
          value={confNovaSenha}
          onChangeText={(text) => setConfNovaSenha(text)}
          secureTextEntry={true}
        />
        <TouchableOpacity style={css.login__button} onPress={() => sendForm()}>
          <Text style={css.login__buttonText}>Trocar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
