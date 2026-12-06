
import Sidebar from "../Sidebar/Sidebar";
import Footer from "../Footer/Footer";
import "./AppLayout.css";

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />

      <div className="app-content-wrapper">
        <main className="app-content">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default AppLayout;
