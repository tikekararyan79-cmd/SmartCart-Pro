import AppRoutes from "./routes/AppRoutes.jsx";
import Navbar from "./components/layout/Navbar/Navbar.jsx";
import Footer from "./components/layout/Footer/Footer.jsx";
import Toast from "./components/common/Toast/Toast.jsx";
import SmartAssistant from "./components/smart/SmartAssistant/SmartAssistant.jsx";
import styles from "./App.module.css";

function App() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main className={styles.main}>
        <AppRoutes />
      </main>
      <Footer />
      <Toast />
      <SmartAssistant />
    </div>
  );
}

export default App;
