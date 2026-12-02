import { Link } from 'react-router-dom';
export default function Forbidden() {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center text-center">
      <div className="display-1 fw-bold text-danger">403</div>
      <h4 className="mb-3">Access Denied</h4>
      <p className="text-muted">You don't have permission to view this page.</p>
      <Link to="/" className="btn btn-danger">Go Home</Link>
    </div>
  );
}
