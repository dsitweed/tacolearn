import { type Dictionary, t } from 'intlayer';

const loginPageContent = {
  key: 'loginPage',
  content: {
    title: t({
      vi: 'Chào mừng trở lại',
      en: 'Welcome back',
    }),
    subtitle: t({
      vi: 'Đăng nhập để tiếp tục.',
      en: 'Sign in to continue.',
    }),
    googleButton: t({ vi: 'Tiếp tục với Google', en: 'Continue with Google' }),
    continueWithGoogle: t({
      vi: 'Bạn sẽ được đăng nhập bằng tài khoản Google của mình.',
      en: 'You will be signed in with your Google account.',
    }),
    noAccount: t({
      vi: 'Chưa có tài khoản? ',
      en: "Don't have an account? ",
    }),
    createAccount: t({
      vi: 'Tạo tài khoản',
      en: 'Create an account',
    }),
  },
} satisfies Dictionary;

export default loginPageContent;
