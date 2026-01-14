// @shared - services
import { apiFetch, apiPost } from "@shared/services/apiClient";

// @shared - types
import type { LoginResponse, UserPayload } from "@shared/types/auth";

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
  getMe: () => apiFetch<UserPayload>("/users/me", { auth: true }),
};

export default usersApi;
