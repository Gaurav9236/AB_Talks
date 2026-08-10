import { useAuth } from "../hooks/useAuth";
import PerformanceDashboard from "../components/PerformanceDashboard";
import Loader from "../components/Loader";

export default function Performance(){
  const {user}=useAuth();
  if(!user) return <Loader/>;
  return (
    <div>
      <h1 style={{fontSize:24, fontWeight:800}}>Analytics 📈</h1>
      <p style={{color:"#a1a1aa", fontSize:14, marginTop:4}}>Premium performance — built like a native app.</p>
      <div style={{marginTop:20}}>
        <PerformanceDashboard currentDay={user.currentDay||1}/>
      </div>
    </div>
  );
}
