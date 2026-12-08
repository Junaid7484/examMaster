import AuthLayout from "../components/auth/AuthLayout";
import ResetPasswordForm from "../components/auth/ResetPasswordForm";

const ResetPassword = () => {
  return (
    <AuthLayout
      title="Create New Password"
      subtitle="Choose a strong new password for your ExamMaster account."
      footerText="Remember your password?"
      footerLink="/login"
      footerLinkText="Login"
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
};

export default ResetPassword;
