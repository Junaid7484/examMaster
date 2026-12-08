import { SearchX } from "lucide-react";
import TestCard from "./TestCard";

const TestGrid = ({ tests = [] }) => {
  return (
    <section className="px-5 py-10 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Available Tests
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Choose a test and continue your preparation.
            </p>
          </div>

          <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-bold text-purple-700">
            {tests.length} {tests.length === 1 ? "Test" : "Tests"} Found
          </span>
        </div>

        {tests.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => (
              <TestCard key={test._id || test.id} test={test} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-purple-600">
              <SearchX size={30} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No Tests Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters to find available tests.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default TestGrid;
