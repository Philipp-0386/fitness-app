export type SignUpPayload = {
  username: string;
  password: string;
  language: 'EN' | 'DE';
  inviteCode: string;
};

export type SuccessfulSignUpResponse = {
  username: string;
};
