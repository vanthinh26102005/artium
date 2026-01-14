// @shared - services
import { apiFetch, apiPost } from "@shared/services/apiClient";

// @shared - types
import type {
  ConfirmPasswordResetPayload,
  LoginResponse,
  RegisterCompletePayload,
  RegisterInitiatePayload,
  RequestOtpResponse,
  RequestPasswordResetPayload,
  RequestPasswordResetResponse,
  UserPayload,
  VerifyPasswordResetPayload,
  VerifyPasswordResetResponse,
} from "@shared/types/auth";

type LoginByEmailInput = {
  email: string;
  password: string;
};

type LoginByGoogleInput = {
  idToken: string;
};

const usersApi = {
  loginByEmail: (input: LoginByEmailInput) =>
    apiPost<LoginResponse>("/users/login", input, { auth: false }),
  loginByGoogle: (input: LoginByGoogleInput) =>
    apiPost<LoginResponse>("/users/login/google", input, { auth: false }),
  loginWithGoogle: (input: LoginByGoogleInput) =>
    apiPost<LoginResponse>("/users/login/google", input, { auth: false }),
  registerInitiate: (input: RegisterInitiatePayload) =>
    apiPost<RequestOtpResponse>("/users/register/initiate", input, { auth: false }),
  registerComplete: (input: RegisterCompletePayload) =>
    apiPost<LoginResponse>("/users/register/complete", input, { auth: false }),
  requestPasswordReset: (input: RequestPasswordResetPayload) =>
    apiPost<RequestPasswordResetResponse>("/users/password/reset/request", input, {
      auth: false,
    }),
  verifyPasswordReset: (input: VerifyPasswordResetPayload) =>
    apiPost<VerifyPasswordResetResponse>("/users/password/reset/verify", input, {
      auth: false,
    }),
  confirmPasswordReset: (input: ConfirmPasswordResetPayload) =>
    apiFetch<LoginResponse>("/users/password/reset/confirm", {
      auth: false,
      method: "PUT",
      body: JSON.stringify(input),
    }),
  getMe: () => apiFetch<UserPayload>("/users/me", { auth: true }),
};

export default usersApi;
