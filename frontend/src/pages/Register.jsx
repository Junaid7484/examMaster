import AuthLayout from "../components/auth/AuthLayout";
import RegisterForm from "../components/auth/RegisterForm";

const Register = () => {
  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join ExamMaster and start your learning journey today."
      footerText="Already have an account?"
      footerLink="/login"
      footerLinkText="Login"
    >
      <RegisterForm />
    </AuthLayout>
  );
};

export default Register;
