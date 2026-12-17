import { useEffect, useId, useState } from "react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Link,
} from "@mui/material";
import { useAuthTranslation } from "../i18n/useAuthTranslation";
import mockAgreementHtml from "./mock-user-agreement.html?raw";

export default function RegistrationAgreement({ agreement, disabled = false }) {
  const { t } = useAuthTranslation();
  const [documentUrl, setDocumentUrl] = useState(null);
  const dialogTitleId = useId();

  useEffect(() => {
    return () => {
      if (documentUrl) URL.revokeObjectURL(documentUrl);
    };
  }, [documentUrl]);

  function openDocument() {
    const document = new Blob([mockAgreementHtml], {
      type: "text/html;charset=utf-8",
    });
    setDocumentUrl(URL.createObjectURL(document));
  }

  return (
    <Box
      sx={{ mt: 2, display: "flex", alignItems: "center", flexWrap: "wrap" }}
    >
      <FormControlLabel
        control={
          <Checkbox
            name="user_agreement"
            checked={agreement.checked}
            required
            disabled={disabled || agreement.registered}
            onChange={(event) => agreement.setChecked(event.target.checked)}
          />
        }
        label={
          <Link
            component="button"
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => {
              event.preventDefault();
              openDocument();
            }}
            sx={{ font: "inherit", textAlign: "start", verticalAlign: "baseline" }}
          >
            {t("Пользовательское соглашение")}
          </Link>
        }
        sx={{
          "& .MuiFormControlLabel-label": {
            fontSize: "0.875rem",
            lineHeight: 1.4,
          },
        }}
      />
      <Dialog
        open={Boolean(documentUrl)}
        onClose={() => setDocumentUrl(null)}
        aria-labelledby={dialogTitleId}
        fullWidth
        maxWidth="md"
      >
        <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, px: 3, py: 2 }}>
          <Button
            type="button"
            startIcon={<ArrowBackIcon />}
            onClick={() => setDocumentUrl(null)}
          >
            {t("Назад")}
          </Button>
          <DialogTitle id={dialogTitleId} sx={{ p: 0 }}>
            {t("Пользовательское соглашение")}
          </DialogTitle>
        </Box>
        <DialogContent dividers sx={{ p: 0 }}>
          <Box
            component="iframe"
            srcDoc={mockAgreementHtml}
            title={t("Пользовательское соглашение")}
            sandbox=""
            sx={{ display: "block", width: "100%", height: "65vh", border: 0 }}
          />
        </DialogContent>
        <DialogActions sx={{ flexWrap: "wrap" }}>
          <Button
            component="a"
            href={documentUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("Открыть документ")}
          </Button>
          <Button type="button" onClick={() => setDocumentUrl(null)}>
            {t("Закрыть")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
