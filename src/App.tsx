import { DeskApp } from "./desk/DeskApp";
import { DeskErrorBoundary } from "./DeskErrorBoundary";

export default function App() {
  return (
    <DeskErrorBoundary>
      <DeskApp />
    </DeskErrorBoundary>
  );
}
