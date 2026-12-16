import MotionRuntime from "../components/MotionRuntime";
export default function Template({ children }) {
  return (
    <div className="route-content">
      <MotionRuntime />
      {children}
    </div>
  );
}
