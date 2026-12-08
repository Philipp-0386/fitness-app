export type SignUpPayload = {
  username: string;
  password: string;
  language: 'EN' | 'DE';
};

export type SuccessfulSignUpResponse = {
  username: string;
};
