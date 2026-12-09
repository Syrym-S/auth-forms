import { useEffect, useState } from "react";
import { getUserAgreementRequest } from "../api/user-agreement";

export function useRegistrationAgreement(role, client) {
  const [version, setVersion] = useState(null);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getUserAgreementRequest(role, controller.signal, client).then(
      (response) => {
        if (controller.signal.aborted) return;

        const agreement = response.data?.data ?? response.data;
        if (!Number.isInteger(agreement?.id) || agreement.id <= 0) {
          setNotFound(true);
          setLoadFailed(true);
        } else {
          setVersion(agreement);
        }
        setLoading(false);
      },
      (error) => {
        if (controller.signal.aborted) return;

        setNotFound(error?.response?.status === 404);
        setLoadFailed(true);
        setLoading(false);
      },
    );

    return () => controller.abort();
  }, [loadAttempt, role, client]);

  function reload() {
    setChecked(false);
    setVersion(null);
    setLoadFailed(false);
    setNotFound(false);
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }

  async function completeRegistration(response, onAccepted) {
    // Acceptance is persisted together with registration for every role.
    setRegistered(true);
    onAccepted(response);
  }

  return {
    version,
    checked,
    setChecked,
    loading,
    loadFailed,
    notFound,
    registered,
    canSubmit: Boolean(version && checked && !loading && !registered),
    reload,
    completeRegistration,
  };
}
