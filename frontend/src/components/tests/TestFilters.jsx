import { SlidersHorizontal, RotateCcw } from "lucide-react";

const TestFilters = ({
  categories,
  difficulties,
  categoryFilter,
  setCategoryFilter,
  difficultyFilter,
  setDifficultyFilter,
  priceFilter,
  setPriceFilter,
  onReset,
}) => {
  return (
    <section className="px-5 pt-12 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-end">
          <div className="flex items-center gap-2 lg:mr-auto">
            <SlidersHorizontal size={21} className="text-purple-600" />
            <h2 className="text-lg font-bold text-slate-900">Filter Tests</h2>
          </div>

          <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="test-category"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Category
              </label>
              <select
                id="test-category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              >
                <option value="All Categories">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="test-difficulty"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Difficulty
              </label>
              <select
                id="test-difficulty"
                value={difficultyFilter}
                onChange={(event) => setDifficultyFilter(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              >
                <option value="All Levels">All Levels</option>
                {difficulties.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="test-price"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Test Price
              </label>
              <select
                id="test-price"
                value={priceFilter}
                onChange={(event) => setPriceFilter(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              >
                <option value="All Prices">All Prices</option>
                <option value="Free">Free</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-purple-200 px-5 text-sm font-semibold text-purple-700 transition hover:bg-purple-50"
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>
        </div>
      </div>
    </section>
  );
};

export default TestFilters;
