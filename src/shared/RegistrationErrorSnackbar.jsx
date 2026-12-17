import { Alert, Snackbar } from "@mui/material";
import { useAuthTranslation } from "../i18n/useAuthTranslation";

export default function RegistrationErrorSnackbar({ message, open, id, onClose }) {
  const { t } = useAuthTranslation();

  return (
    <Snackbar
      key={id}
      open={open}
      autoHideDuration={6000}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert
        severity="error"
        variant="filled"
        onClose={onClose}
        sx={{
          width: "100%",
          maxWidth: 600,
          maxHeight: "40vh",
          overflowY: "auto",
          overflowWrap: "anywhere",
        }}
      >
        {t(message)}
      </Alert>
    </Snackbar>
  );
}
