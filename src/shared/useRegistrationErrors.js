import { useCallback, useState } from "react";

export function useRegistrationErrors() {
  const [error, setError] = useState("");
  const [notification, setNotification] = useState({
    message: "",
    open: false,
    id: 0,
  });

  const showNotification = useCallback((message) => {
    setNotification((previous) => ({
      message: message || previous.message,
      open: Boolean(message),
      id: previous.id + 1,
    }));
  }, []);

  const setErrorMessage = useCallback((message, serverError) => {
    const status = serverError?.response?.status;
    const backendMessage = serverError?.response?.data?.message;
    const displayMessage =
      (status === 400 || status === 401) &&
      typeof backendMessage === "string" && backendMessage.trim()
        ? backendMessage.trim()
        : message;

    setError(displayMessage);
    showNotification(displayMessage);
  }, [showNotification]);

  const onInvalid = useCallback((errors) => {
    const firstError = Object.values(errors).find((field) => field?.message);
    showNotification(firstError?.message || "Проверьте выделенные поля");
  }, [showNotification]);

  const onClose = useCallback((_event, reason) => {
    if (reason === "clickaway") return;
    setNotification((previous) => ({ ...previous, open: false }));
  }, []);

  return {
    error,
    setErrorMessage,
    onInvalid,
    snackbarProps: { ...notification, onClose },
  };
}
