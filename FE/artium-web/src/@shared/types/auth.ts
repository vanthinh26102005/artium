export type UserPayload = {
  id: string;
  sub?: string;
  email: string;
  username?: string | null;
  displayName?: string | null;
  roles: string[];
  avatarUrl?: string | null;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: UserPayload;
};
