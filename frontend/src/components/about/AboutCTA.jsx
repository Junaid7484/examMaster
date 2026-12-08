import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const AboutCTA = () => {
  return (
    <section className="px-5 pb-20 sm:px-8">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-purple-700 to-indigo-800 px-7 py-14 text-center text-white sm:px-12">
        <h2 className="text-3xl font-extrabold sm:text-4xl">
          Ready to Take the Next Step?
        </h2>

        <p className="mx-auto mt-4 max-w-xl leading-7 text-purple-100">
          Start practicing today and make every learning opportunity count.
        </p>

        <Link
          to="/register"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-purple-800 transition hover:bg-purple-50"
        >
          Create Your Account
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
};

export default AboutCTA;
