import {
  Box,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { useAuthTranslation } from "../i18n/useAuthTranslation";

export default function RegistrationAgreement({ agreement, disabled = false }) {
  const { t } = useAuthTranslation();

  return (
    <Box sx={{ mt: 2 }}>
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
        label={t("Я принимаю пользовательское соглашение")}
      />
    </Box>
  );
}
