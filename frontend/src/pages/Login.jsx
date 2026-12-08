import AuthLayout from "../components/auth/AuthLayout";
import LoginForm from "../components/auth/LoginForm";

const Login = () => {
  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Login to continue your learning journey with ExamMaster."
      footerText="Don't have an account?"
      footerLink="/register"
      footerLinkText="Create Account"
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default Login;
