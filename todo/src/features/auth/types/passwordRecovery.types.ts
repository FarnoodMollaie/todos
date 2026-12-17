import type { ResponseTypes } from "../../../shared/types/responseTypes";

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type PasswordRecoveryResponse = ResponseTypes & {
  data: { message: string };
};
