import axios from "axios";
import i18n from "../i18n";

export const isStaging = window?.APP_DATA?.mode === "staging";

const baseURL = window?.APP_DATA?.rest_url;
const nonce = window?.APP_DATA?.nonce;

console.log(baseURL);

export const api = axios.create({
  baseURL: baseURL,
  headers: {
    ...(nonce && { "X-WP-Nonce": nonce }),
  },
});

api.interceptors.request.use((config) => {
  config.headers.set("Accept-Language", i18n.language || "ru");
  return config;
});
