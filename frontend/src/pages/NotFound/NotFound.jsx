import { Link } from "react-router-dom";
import Button from "../../components/common/Button/Button.jsx";

function NotFound() {
  return (
    <div className="container page-content" style={{ textAlign: "center" }}>
      <h1 style={{ fontSize: "6rem", marginBottom: "1rem" }}>404</h1>
      <h2 className="section-title">Page Not Found</h2>
      <p className="section-subtitle">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/">
        <Button>Go Home</Button>
      </Link>
    </div>
  );
}

export default NotFound;
