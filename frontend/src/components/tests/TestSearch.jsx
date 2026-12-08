import { Search, X } from "lucide-react";

const TestSearch = ({ searchQuery = "", setSearchQuery = () => {} }) => {
  return (
    <section className="px-5 sm:px-8">
      <div className="mx-auto -mt-8 max-w-4xl">
        <div className="relative flex items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-purple-100/50">
          <Search size={23} className="ml-4 shrink-0 text-purple-600" />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tests by name or subject..."
            className="h-12 w-full bg-transparent px-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 sm:text-base"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-purple-50 hover:text-purple-700"
            >
              <X size={19} />
            </button>
          )}
        </div>

        <p className="mt-3 text-center text-sm text-slate-500">
          Search for your next practice test and start preparing.
        </p>
      </div>
    </section>
  );
};

export default TestSearch;
