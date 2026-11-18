import "./Dashboard.css";

function Dashboard() {
  return (
    <div className="dashboard-page">
      <h1>Dashboard</h1>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Companies</h3>
          <p>0</p>
        </div>

        <div className="dashboard-card">
          <h3>Roles</h3>
          <p>0</p>
        </div>

        <div className="dashboard-card">
          <h3>Users</h3>
          <p>0</p>
        </div>

        <div className="dashboard-card">
          <h3>Settings</h3>
          <p>Active</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;