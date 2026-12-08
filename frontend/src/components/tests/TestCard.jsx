import { Link } from "react-router-dom";
import {
  BookOpen,
  Clock,
  FileQuestion,
  ArrowRight,
  IndianRupee,
} from "lucide-react";

const TestCard = ({ test }) => {
  if (!test) return null;

  const isPaid = test.accessType === "paid";

  return (
    <div className="group flex h-full flex-col rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl">
      {/* Category and access */}
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
          {test.category || "General"}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            isPaid ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
          }`}
        >
          {isPaid ? "Paid" : "Free"}
        </span>
      </div>

      {/* Test details */}
      <div className="mt-5 flex-1">
        <h3 className="text-lg font-extrabold text-gray-900 transition group-hover:text-violet-700">
          {test.title}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
          {test.description ||
            "Practice and improve your examination skills with this test."}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FileQuestion size={17} className="text-violet-600" />
            <span>{test.questions?.length || 0} Questions</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock size={17} className="text-violet-600" />
            <span>{test.duration} Minutes</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <BookOpen size={17} className="text-violet-600" />
            <span>{test.difficulty || "Beginner"}</span>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <IndianRupee size={17} className="text-violet-600" />
            <span>{isPaid ? test.price : "Free"}</span>
          </div>
        </div>
      </div>

      {/* Action */}
      <Link
        to={`/student/tests/${test._id}`}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-800"
      >
        Start Test
        <ArrowRight size={17} />
      </Link>
    </div>
  );
};

export default TestCard;
