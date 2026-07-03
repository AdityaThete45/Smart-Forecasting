import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 text-white">
      <h1 className="text-4xl font-bold mb-4">
        Smart Forecasting
      </h1>
      <p className="text-gray-400 mb-8">
        AI Decision Support for Food Startups
      </p>

      <Link
        to="/dashboard"
        className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}

export default Home;
