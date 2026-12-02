import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center text-center">
      <div className="display-1 fw-bold text-primary">404</div>
      <h4 className="mb-3">Page Not Found</h4>
      <Link to="/" className="btn btn-primary">Go Home</Link>
    </div>
  );
}
