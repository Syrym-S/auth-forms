import axios from "axios";
import i18n from "../../i18n";

const appData = window?.APP_DATA || window?.app_data || {};

const isStaging =
  appData.mode === "staging" ||
  window.location.pathname.startsWith("/staging/") ||
  /\/staging\//.test(appData.rest_url || "");

const MANUFACTURER_HOST = "https://manufacturer.360logistics.kz";

const restUrl = appData.rest_url || "";
const baseURL = restUrl.startsWith(MANUFACTURER_HOST)
  ? restUrl
  : `${MANUFACTURER_HOST}${isStaging ? "/staging" : ""}/wp-json/`;

export const manufacturerApi = axios.create({
  baseURL,
});

manufacturerApi.interceptors.request.use((config) => {
  config.headers.set("Accept-Language", i18n.language || "ru");
  const nonce = window?.APP_DATA?.nonce || window?.app_data?.nonce;
  if (nonce && !config.headers.has("X-WP-Nonce")) {
    config.headers.set("X-WP-Nonce", nonce);
  }
  return config;
});
