import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import NotificationList from "../components/student/notifications/NotificationList";

const StudentNotifications = () => {
  return (
    <div className="w-full space-y-6">
      <NotificationList />
    </div>
  );
};

export default StudentNotifications;
