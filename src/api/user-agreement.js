import { api } from "./client.js";

// Uses the current role's REST URL and WordPress nonce from the shared client.
export const getUserAgreementRequest = (role, signal, client = api) =>
  client.get(`/${role}/user-agreement`, {
    baseURL: client.defaults.baseURL || "/wp-json/",
    signal,
  });

export const acceptUserAgreementRequest = (agreementVersionId, nonce) =>
  api.post(
    "/user-agreement/accept",
    { agreement_version_id: agreementVersionId },
    {
      baseURL: api.defaults.baseURL || "/wp-json/",
      ...(nonce && { headers: { "X-WP-Nonce": nonce } }),
    },
  );
