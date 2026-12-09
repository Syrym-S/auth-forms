import AuthHeader from "../../shared/AuthHeader";
import { useAuthTranslation } from "../../i18n/useAuthTranslation";
import FormButton from "../../shared/FormButton";
import RegistrationAgreement from "../../shared/RegistrationAgreement";
import { useRegistrationAgreement } from "../../shared/useRegistrationAgreement";
import RegistrationLanguageSelect from "../../shared/RegistrationLanguageSelect";
import i18n from "../../i18n";
import FormInput from "../../shared/FormInput";
import {
  Box,
  Button,
  Typography,
  Divider,
  Alert,
  CircularProgress,
  FormHelperText,
  IconButton,
  MenuItem,
} from "@mui/material";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import { registerRequest } from "../../api/auth";
import { normalizeBackendParams } from "../../shared/backend-validation-error.helpers";
import { formatPhoneInput } from "../../shared/phone-format.helpers";
import { passwordPatternRule } from "../../shared/password-validation.helpers";
import {
  DOCUMENT_ISSUED_BY_OPTIONS,
  getTodayDateInputValue,
  validateNotAfterToday,
} from "../../shared/identity-document.helpers";
import { NotRegisteredModal } from "../../shared/NotRegisteredModal";
import {
  getVerifyRegistered,
  getSupportContacts,
  getRegistrationNotVerifiedError,
} from "../../shared/verify-registered.helpers";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

const isRegistrationDocumentsEnabled =
  window?.APP_DATA?.features?.registration_documents;

export default function Register() {
  const { t } = useAuthTranslation();
  const agreement = useRegistrationAgreement("factor");
  const [error, setErrorMessage] = useState("");
  const [isNotRegisteredOpen, setIsNotRegisteredOpen] = useState(false);
  const [support, setSupport] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    setError,
    control,
  } = useForm({
    defaultValues: {
      language: i18n.language,
      documentIssueDate: "",
      documentIssuedBy: "",
    },
  });

  const BACKEND_FIELD_MAP = {
    email: { field: "email", message: "Проверьте правильность email" },
    iin: { field: "iin", message: "ИИН указан некорректно" },
    password: { field: "password", message: "Проверьте пароль" },
    company_name: {
      field: "companyName",
      message: "Проверьте название компании",
    },
    company_bin: { field: "companyBin", message: "БИН указан некорректно" },
    company_bik: { field: "companyBik", message: "БИК указан некорректно" },
    company_account: {
      field: "companyAccount",
      message: "Проверьте расчетный счет",
    },
    company_address: {
      field: "companyAddress",
      message: "Проверьте адрес компании",
    },
    fio: { field: "fio", message: "Проверьте корректность ФИО" },
    phone: { field: "phone", message: "Проверьте номер телефона" },
    document_number: {
      field: "documentNumber",
      message: "Проверьте номер документа",
    },
    issue_country: {
      field: "issueCountry",
      message: "Укажите страну выдачи документа",
    },
    document_issue_date: {
      field: "documentIssueDate",
      message: "Проверьте дату выдачи документа",
    },
    document_issued_by: {
      field: "documentIssuedBy",
      message: "Укажите, кем выдан документ",
    },
    registration_document: {
      field: "legalEntityRegistrationDocument",
      message: "Проверьте загруженный документ о регистрации",
    },
    employer_document: {
      field: "employeeEmploymentDocument",
      message: "Проверьте загруженный документ о праве подписи",
    },
  };

  const legalEntityRegistrationDocument = watch(
    "legalEntityRegistrationDocument",
  );
  const employeeEmploymentDocument = watch("employeeEmploymentDocument");

  const onSubmit = async (data) => {
    data.agreement_accepted = agreement.checked;
    data.agreement_version_id = agreement.version?.id ?? null;
    if (!agreement.canSubmit) return;
    setErrorMessage("");

    console.log(data);

    try {
      const formData = new FormData();

      formData.append("agreement_accepted", data.agreement_accepted);
      formData.append("agreement_version_id", data.agreement_version_id);

      formData.append("email", data.email);
      formData.append("language", data.language);
      formData.append("company_name", data.companyName);
      formData.append("company_bin", data.companyBin);
      formData.append("company_bik", data.companyBik);
      formData.append("company_account", data.companyAccount);
      formData.append("company_address", data.companyAddress);
      formData.append("iin", data.iin);
      formData.append("fio", data.fio);
      formData.append("phone", data.phone);
      formData.append("document_number", data.documentNumber);
      formData.append("issue_country", data.issueCountry);
      formData.append("document_issue_date", data.documentIssueDate);
      formData.append("document_issued_by", data.documentIssuedBy);
      formData.append("password", data.password);
      formData.append("password_confirm", data.password_confirm);

      if (isRegistrationDocumentsEnabled) {
        formData.append(
          "registration_document",
          data.legalEntityRegistrationDocument[0],
        );

        formData.append(
          "registration_document_name",
          "Документ о регистрации юридического лица",
        );

        formData.append(
          "employer_document",
          data.employeeEmploymentDocument[0],
        );

        formData.append(
          "employer_document_name",
          "Документ о трудоустройстве сотрудника с правом подписи или приказ о назначении первого руководителя",
        );
      }

      const res = await registerRequest(formData, window?.APP_DATA?.nonce);

      if (res.data?.error) {
        throw new Error(res.data.error);
      }

      await agreement.completeRegistration(res, () => {
        if (!getVerifyRegistered(res)) {
          setSupport(getSupportContacts(res));
          setIsNotRegisteredOpen(true);
        }
      });
    } catch (e) {
      const notVerifiedSupport = getRegistrationNotVerifiedError(e);

      if (notVerifiedSupport) {
        setSupport(notVerifiedSupport);
        setIsNotRegisteredOpen(true);
        return;
      }

      const ulStatus = e?.response?.data?.ul_status;

      if (ulStatus) {
        if (ulStatus === "pending") {
          setErrorMessage(
            "Не удалось найти организацию по указанному БИН. Проверьте правильность БИН и повторите попытку.",
          );
        } else if (ulStatus === "unknown") {
          setErrorMessage(
            "Сервис проверки документов временно недоступен. Попробуйте позже.",
          );
        } else {
          setErrorMessage(
            "Не удалось проверить организацию. Попробуйте позже.",
          );
        }
        return;
      }

      if (e?.response?.data?.error === "Company exists") {
        setError("companyBin", {
          type: "server",
          message: "Компания с таким БИН уже зарегистрирована",
        });
        setErrorMessage("Проверьте БИН — компания уже зарегистрирована");
        return;
      }

      if (e?.response?.data?.error === "User exists") {
        setErrorMessage("Пользователь с таким email уже зарегистрирован");
        return;
      }

      if (
        e?.response?.data?.error ===
        "Registration document (file + name) is required"
      ) {
        setError(BACKEND_FIELD_MAP.registration_document.field, {
          type: "server",
          message: "Загрузите документ",
        });
        setError(BACKEND_FIELD_MAP.employer_document.field, {
          type: "server",
          message: "Загрузите документ",
        });
        setErrorMessage("Необходимо загрузить документ о регистрации");
        return;
      }

      const params = e.response?.data?.data?.params;
      const paramEntries = normalizeBackendParams(params);

      const unmatchedMessages = [];
      let matchedAny = false;

      paramEntries.forEach(({ fieldName, backendMessage }) => {
        const mapping = BACKEND_FIELD_MAP[fieldName];
        if (mapping) {
          matchedAny = true;
          setError(mapping.field, {
            type: "server",
            message: mapping.message,
          });
        } else {
          unmatchedMessages.push(backendMessage || fieldName);
        }
      });

      if (matchedAny && unmatchedMessages.length === 0) {
        setErrorMessage("Проверьте выделенные поля");
      } else if (matchedAny) {
        setErrorMessage({
          key: "Проверьте выделенные поля. Также: {{messages}}",
          values: { messages: unmatchedMessages },
        });
      } else if (unmatchedMessages.length > 0) {
        setErrorMessage(unmatchedMessages.join(", "));
      } else {
        setErrorMessage(
          e.response?.data?.message || e?.message || "Ошибка регистрации",
        );
      }
    }
  };

  return (
    <AuthLayout>
      <NotRegisteredModal open={isNotRegisteredOpen} support={support} />

      <AuthHeader
        languageSelect={<RegistrationLanguageSelect control={control} />}
      >
        {t("Регистрация")}
      </AuthHeader>

      {error && <Alert severity="error">{t(error)}</Alert>}

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormInput
          fullWidth
          label={t("БИН")}
          placeholder="210540012345"
          margin="normal"
          error={!!errors.companyBin}
          helperText={t(errors.companyBin?.message)}
          {...register("companyBin", {
            required: "Введите БИН компании",
            minLength: {
              value: 12,
              message: "БИН должен содержать минимум 12 символов",
            },
          })}
        />

        <FormInput
          fullWidth
          label={t("Название компании")}
          placeholder={t("ТОО «Алтын Жол Логистик»")}
          margin="normal"
          error={!!errors.companyName}
          helperText={t(errors.companyName?.message)}
          {...register("companyName", {
            required: "Введите название компании",
          })}
        />

        <FormInput
          fullWidth
          label={t("Юридический адрес")}
          placeholder={t("г. Алматы, ул. Абая, д. 10, оф. 5")}
          margin="normal"
          error={!!errors.companyAddress}
          helperText={t(errors.companyAddress?.message)}
          {...register("companyAddress", {
            required: "Введите адрес компании",
          })}
        />

        <FormInput
          fullWidth
          label={t("БИК")}
          placeholder="BANKKZKX"
          margin="normal"
          error={!!errors.companyBik}
          helperText={t(errors.companyBik?.message)}
          {...register("companyBik", {
            required: "Введите БИК компании",
          })}
        />

        <FormInput
          fullWidth
          label={t("ИИК (расчётный счёт)")}
          placeholder="KZ123456789012345678"
          margin="normal"
          error={!!errors.companyAccount}
          helperText={t(errors.companyAccount?.message)}
          {...register("companyAccount", {
            required: "Введите расчетный счет",
          })}
        />

        <FormInput
          fullWidth
          label={t("ФИО")}
          placeholder={t("Нурланов Ерлан Серикович")}
          margin="normal"
          error={!!errors.fio}
          helperText={t(errors.fio?.message)}
          {...register("fio", {
            required: "Введите ФИО",
          })}
        />

        <FormInput
          fullWidth
          label={t("ИИН")}
          placeholder="900115300123"
          margin="normal"
          error={!!errors.iin}
          helperText={t(errors.iin?.message)}
          {...register("iin", {
            required: "Введите ИИН",
          })}
        />

        <FormInput
          fullWidth
          label={t("Номер документа")}
          placeholder="012345678"
          margin="normal"
          error={!!errors.documentNumber}
          helperText={t(errors.documentNumber?.message)}
          {...register("documentNumber", {
            required: "Введите номер документа",
          })}
        />

        <FormInput
          fullWidth
          label={t("Страна документа")}
          placeholder="KZ"
          margin="normal"
          error={!!errors.issueCountry}
          helperText={t(errors.issueCountry?.message)}
          {...register("issueCountry", {
            required: "Введите страну выдачи",
          })}
        />

        <FormInput
          fullWidth
          type="date"
          label={t("Когда выдан документ")}
          margin="normal"
          error={!!errors.documentIssueDate}
          helperText={t(errors.documentIssueDate?.message)}
          {...register("documentIssueDate", {
            required: "Укажите дату выдачи документа",
            validate: validateNotAfterToday,
          })}
          slotProps={{
            inputLabel: {
              shrink: true,
            },
            htmlInput: {
              max: getTodayDateInputValue(),
            },
          }}
        />

        <Controller
          name="documentIssuedBy"
          control={control}
          rules={{ required: "Укажите, кем выдан документ" }}
          render={({ field }) => (
            <FormInput
              select
              fullWidth
              label={t("Кем выдан документ")}
              margin="normal"
              error={!!errors.documentIssuedBy}
              helperText={t(errors.documentIssuedBy?.message)}
              inputRef={field.ref}
              name={field.name}
              value={field.value}
              onBlur={field.onBlur}
              onChange={field.onChange}
            >
              {DOCUMENT_ISSUED_BY_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {t(option)}
                </MenuItem>
              ))}
            </FormInput>
          )}
        />

        {isRegistrationDocumentsEnabled && (
          <>
            <Box
              sx={{
                border: "1px solid",
                my: 1,
                borderColor: errors.legalEntityRegistrationDocument
                  ? "error.main"
                  : "divider",
                borderRadius: 2,
                p: 2,
                transition: "0.2s",
                "&:hover": {
                  borderColor: "primary.main",
                  backgroundColor: "action.hover",
                },
              }}
            >
              <Typography
                sx={{
                  color: "rgba(0, 0, 0, 0.6)",
                  fontSize: "1rem",
                  lineHeight: 1.4375,
                  letterSpacing: "0.00938em",
                  fontWeight: 400,
                }}
              >
                {t("Документ о регистрации юридического лица")}
              </Typography>

              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadFileIcon />}
              >
                {t("Выбрать файл")}
                <input
                  hidden
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  {...register("legalEntityRegistrationDocument", {
                    required:
                      "Документ о регистрации юридического лица обязателен",
                  })}
                />
              </Button>

              {legalEntityRegistrationDocument?.[0] && (
                <Box
                  sx={{
                    mt: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: 1.5,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    backgroundColor: "background.paper",
                  }}
                >
                  {legalEntityRegistrationDocument[0].type.startsWith(
                    "image/",
                  ) ? (
                    <Box
                      component="img"
                      src={URL.createObjectURL(
                        legalEntityRegistrationDocument[0],
                      )}
                      alt={legalEntityRegistrationDocument[0].name}
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 1,
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 1,
                        backgroundColor: "action.hover",
                      }}
                    >
                      <InsertDriveFileOutlinedIcon
                        color="primary"
                        fontSize="large"
                      />
                    </Box>
                  )}

                  <Box
                    sx={{
                      minWidth: 0,
                      flex: 1,
                    }}
                  >
                    <Typography
                      variant="body2"
                      fontWeight={500}
                      noWrap
                      title={legalEntityRegistrationDocument[0].name}
                    >
                      {legalEntityRegistrationDocument[0].name}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      {(
                        legalEntityRegistrationDocument[0].size /
                        1024 /
                        1024
                      ).toFixed(2)}{" "}
                      MB
                    </Typography>
                  </Box>

                  <IconButton
                    color="error"
                    onClick={() =>
                      setValue("legalEntityRegistrationDocument", null)
                    }
                  >
                    <DeleteOutlineOutlinedIcon />
                  </IconButton>
                </Box>
              )}

              {errors.legalEntityRegistrationDocument && (
                <FormHelperText error>
                  {t(errors.legalEntityRegistrationDocument.message)}
                </FormHelperText>
              )}
            </Box>

            <Box
              sx={{
                border: "1px solid",
                my: 1,
                borderColor: errors.employeeEmploymentDocument
                  ? "error.main"
                  : "divider",
                borderRadius: 2,
                p: 2,
                transition: "0.2s",
                "&:hover": {
                  borderColor: "primary.main",
                  backgroundColor: "action.hover",
                },
              }}
            >
              <Typography
                sx={{
                  color: "rgba(0, 0, 0, 0.6)",
                  fontSize: "1rem",
                  lineHeight: 1.4375,
                  letterSpacing: "0.00938em",
                  fontWeight: 400,
                }}
              >
                {t("Документ о трудоустройстве сотрудника")}
              </Typography>

              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadFileIcon />}
              >
                {t("Выбрать файл")}
                <input
                  hidden
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  {...register("employeeEmploymentDocument", {
                    required:
                      "Документ о трудоустройстве сотрудника обязателен",
                  })}
                />
              </Button>

              {employeeEmploymentDocument?.[0] && (
                <Box
                  sx={{
                    mt: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: 1.5,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    backgroundColor: "background.paper",
                  }}
                >
                  {employeeEmploymentDocument[0].type.startsWith("image/") ? (
                    <Box
                      component="img"
                      src={URL.createObjectURL(employeeEmploymentDocument[0])}
                      alt={employeeEmploymentDocument[0].name}
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 1,
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 1,
                        backgroundColor: "action.hover",
                      }}
                    >
                      <InsertDriveFileOutlinedIcon
                        color="primary"
                        fontSize="large"
                      />
                    </Box>
                  )}

                  <Box
                    sx={{
                      minWidth: 0,
                      flex: 1,
                    }}
                  >
                    <Typography
                      variant="body2"
                      fontWeight={500}
                      noWrap
                      title={employeeEmploymentDocument[0].name}
                    >
                      {employeeEmploymentDocument[0].name}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      {(
                        employeeEmploymentDocument[0].size /
                        1024 /
                        1024
                      ).toFixed(2)}{" "}
                      MB
                    </Typography>
                  </Box>

                  <IconButton
                    color="error"
                    onClick={() => setValue("employeeEmploymentDocument", null)}
                  >
                    <DeleteOutlineOutlinedIcon />
                  </IconButton>
                </Box>
              )}

              {errors.employeeEmploymentDocument && (
                <FormHelperText error>
                  {t(errors.employeeEmploymentDocument.message)}
                </FormHelperText>
              )}
            </Box>
          </>
        )}

        <Controller
          name="phone"
          control={control}
          rules={{
            required: "Введите телефон",
            pattern: {
              value: /^\+?[0-9]{10,15}$/,
              message: "Некорректный номер телефона",
            },
          }}
          render={({ field }) => (
            <FormInput
              fullWidth
              label={t("Телефон")}
              placeholder="+7 (700) 123-45-67"
              margin="normal"
              error={!!errors.phone}
              helperText={t(errors.phone?.message)}
              inputRef={field.ref}
              name={field.name}
              onBlur={field.onBlur}
              value={formatPhoneInput(field.value).display}
              onChange={(e) => {
                field.onChange(
                  formatPhoneInput(e.target.value, field.value).value,
                );
              }}
            />
          )}
        />

        <FormInput
          fullWidth
          label={t("Email")}
          placeholder="nurlanov.erlan@gmail.com"
          margin="normal"
          error={!!errors.email}
          helperText={t(errors.email?.message)}
          {...register("email", {
            required: "Введите email",
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: "Некорректный email",
            },
          })}
        />

        <FormInput
          type="password"
          fullWidth
          label={t("Пароль")}
          margin="normal"
          error={!!errors.password}
          helperText={t(errors.password?.message)}
          {...register("password", {
            required: "Введите пароль",
            minLength: {
              value: 6,
              message: "Минимум 6 символов",
            },
            pattern: passwordPatternRule,
          })}
        />

        <FormInput
          type="password"
          fullWidth
          label={t("Повторите пароль")}
          margin="normal"
          error={!!errors.password_confirm}
          helperText={t(errors.password_confirm?.message)}
          {...register("password_confirm", {
            required: "Подтвердите пароль",
            validate: (value) =>
              value === watch("password") || "Пароли не совпадают",
          })}
        />

        <RegistrationAgreement agreement={agreement} disabled={isSubmitting} />

        <FormButton
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          type="submit"
          disabled={isSubmitting || !agreement.canSubmit}
        >
          {t("Регистрация")}
        </FormButton>
      </form>

      <Box mt={3}>
        <Divider sx={{ mb: 2 }} />
        <FormButton component={Link} to="/login" fullWidth variant="outlined">
          {t("Войти")}
        </FormButton>
      </Box>
    </AuthLayout>
  );
}
