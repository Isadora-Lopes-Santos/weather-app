# 🌦️ Weather App (App de Clima Simples)

Aplicativo simples de clima desenvolvido em **Node.js** que recebe o nome de uma cidade via terminal, consulta a API do **Open-Meteo** e exibe a **temperatura atual** de forma clara e amigável.

Este projeto tem foco em **aprendizado**, boas práticas e organização de código.

---

## 📌 Funcionalidades

* Recebe o nome da cidade como entrada do usuário
* Converte cidade → latitude e longitude (Geocoding)
* Consulta a API do Open-Meteo
* Exibe a temperatura atual em °C
* Tratamento básico de erros (cidade não encontrada, falha na API)

---

## 🛠️ Tecnologias Utilizadas

* **Node.js** (18+)
* **JavaScript**
* **Open-Meteo API** (gratuita, sem necessidade de API Key)

---

## 📁 Estrutura do Projeto

```bash
weather-app/
│
├── weather.js      # Script principal
├── package.json    # Configurações do projeto
└── README.md       # Documentação
```

---

## 🚀 Como Executar o Projeto

### 1️⃣ Pré-requisitos

* Node.js instalado (versão 18 ou superior)

Verifique com:

```bash
node -v
```

---

### 2️⃣ Clonar o repositório

```bash
git clone https://github.com/Isadora-Lopes-Santos/weather-app.git
cd weather-app
```

---

### 3️⃣ Executar o script

```bash
node weather.js "São Paulo"
```

📤 Exemplo de saída:

```text
🌍 Cidade: São Paulo, BR
🌡️ Temperatura atual: 24°C
```

---

## 🧠 Como o App Funciona

1. O usuário informa o nome da cidade
2. O app consulta a **API de Geocoding** do Open-Meteo
3. Obtém latitude e longitude
4. Consulta o clima atual da cidade
5. Exibe a temperatura no terminal

---

## 🌐 APIs Utilizadas

* Geocoding:

  * [https://geocoding-api.open-meteo.com](https://geocoding-api.open-meteo.com)

* Clima:

  * [https://api.open-meteo.com](https://api.open-meteo.com)

📌 Documentação oficial:
[https://open-meteo.com/](https://open-meteo.com/)

---

## 📚 Possíveis Melhorias Futuras

* Exibir sensação térmica
* Mostrar previsão para os próximos dias
* Criar interface web (HTML + CSS)
* Separar o código em services e utils
* Permitir busca por várias cidades

---

## 👩‍💻 Autoria

Projeto desenvolvido por Isadora para fins de estudo e prática com APIs, JavaScript e IA.

---

✨ Sinta-se à vontade para clonar, modificar e evoluir este projeto!
