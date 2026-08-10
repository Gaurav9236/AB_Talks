import BottomNav from "../components/BottomNav";
import DesktopNav from "../components/DesktopNav";
import AIAssistant from "../components/AIAssistant";

export default function MainLayout({ children }) {
  return (
    <div className="main-shell">
      <DesktopNav />
      <div className="main-content">
        {children}
      </div>
      <BottomNav />
      <AIAssistant />
    </div>
  );
}
