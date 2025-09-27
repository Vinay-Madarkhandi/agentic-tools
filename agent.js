import { GoogleGenAI, Type } from "@google/genai";
import axios from "axios";
import readLineSync from "readline-sync";
import dotenv from "dotenv";
import { instrictions } from "./systemInstruction.js";
dotenv.config();

async function getPrice({ crypto }) {
  try {
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${crypto}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching price:", error);
  }
}

async function getWeather({ location }) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${process.env.WEATHER_API_KEY}`;
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching weather:", error);
  }
}

function sum({ num1, num2 }) {
  return num1 + num2;
}

function checkPrime({ num }) {
  if (num <= 1) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
}

const getPriceDeclaration = {
  name: "getPrice",
  description: "Gets the current price of a cryptocurrency.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      crypto: {
        type: Type.STRING,
        description: "The cryptocurrency to get the price for.",
      },
    },
    required: ["crypto"],
  },
};

const sumDeclaration = {
  name: "sum",
  description: "Gets the sum of the two numbers.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      num1: {
        type: Type.NUMBER,
        description: "This will be the first number.",
      },
      num2: {
        type: Type.NUMBER,
        description: "This will be the second number.",
      },
    },
    required: ["num1", "num2"],
  },
};

const primeDeclaration = {
  name: "checkPrime",
  description: "Gets the number to be checked wether its prime or not.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      num: {
        type: Type.NUMBER,
        description:
          "This will be the number which will be checked is this is prime or not.",
      },
    },
    required: ["num"],
  },
};

const weatherDeclaration = {
  name: "getWeather",
  description: "Gets the current weather of a location.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      location: {
        type: Type.STRING,
        description: "The location to get the weather for.",
      },
    },
    required: ["location"],
  },
};

const avaliableFunctions = {
  getPrice: getPrice,
  sum: sum,
  checkPrime: checkPrime,
  getWeather: getWeather,
};

const history = [];
const config = {
  systemInstruction: instrictions,
  tools: [
    {
      functionDeclarations: [
        getPriceDeclaration,
        sumDeclaration,
        primeDeclaration,
        weatherDeclaration,
      ],
    },
  ],
};

async function chatting(message) {
  history.push({
    role: "user",
    parts: [{ text: message }],
  });

  const ai = new GoogleGenAI({});

  while (true) {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: history,
      config: config,
    });

    if (response.functionCalls && response.functionCalls.length > 0) {
      const { name, args } = response.functionCalls[0];

      const functionCall = avaliableFunctions[name];

      const result = await functionCall(args);

      const functionResponse = {
        name: name,
        response: {
          result: result,
        },
      };

      history.push({
        role: "model",
        parts: [{ functionCall: response.functionCalls[0] }],
      });

      history.push({
        role: "user",
        parts: [{ functionResponse: functionResponse }],
      });
    } else {
      history.push({
        role: "model",
        parts: [{ text: response.text }],
      });
      console.log(response.text);
      break;
    }
  }
}

async function main() {
  const userQuestion = readLineSync.question("Ask me anything -->");
  await chatting(userQuestion);
  main();
}

main();
