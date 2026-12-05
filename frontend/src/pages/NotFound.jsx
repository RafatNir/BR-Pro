import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page narrow center-text">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn">
        Back to Home
      </Link>
    </div>
  );
}
