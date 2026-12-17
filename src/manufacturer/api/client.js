import axios from "axios";
import i18n from "../../i18n";

export const manufacturerApi = axios.create({
  baseURL: "https://manufacturer.360logistics.kz/wp-json/",
});

manufacturerApi.interceptors.request.use((config) => {
  config.headers.set("Accept-Language", i18n.language || "ru");
  const nonce = window?.APP_DATA?.nonce || window?.app_data?.nonce;
  if (nonce && !config.headers.has("X-WP-Nonce")) {
    config.headers.set("X-WP-Nonce", nonce);
  }
  return config;
});
