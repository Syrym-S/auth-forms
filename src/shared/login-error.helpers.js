export function getLoginErrorMessage(error) {
  const status = error?.response?.status;
  const backendMessage = error?.response?.data?.message;

  if (
    (status === 400 || status === 401) &&
    typeof backendMessage === "string" &&
    backendMessage.trim()
  ) {
    return backendMessage.trim();
  }

  const backendError = error?.response?.data?.error;

  if (
    typeof backendError === "string" &&
    backendError.trim().toLowerCase() === "invalid credentials"
  ) {
    return "Неверный email или пароль";
  }

  return "Ошибка входа. Попробуйте позже.";
}
