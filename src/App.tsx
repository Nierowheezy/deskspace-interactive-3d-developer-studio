import { StudioCanvas } from './components/scene/StudioCanvas';
import { StudioHUD } from './components/ui/StudioHUD';
import { MainMonitorOS } from './components/ui/MainMonitorOS';
import { SecondaryMonitorConsole } from './components/ui/SecondaryMonitorConsole';
import { CodeEditorModal } from './components/ui/CodeEditorModal';
import { DeskObjectModals } from './components/ui/DeskObjectModals';
import { NigeriaRadioEngine } from './components/audio/NigeriaRadioEngine';
import { OSBootLoader } from './components/ui/OSBootLoader';

export default function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0e1013]">
      <StudioCanvas />
      <StudioHUD />
      <MainMonitorOS />
      <SecondaryMonitorConsole />
      <CodeEditorModal />
      <DeskObjectModals />
      <NigeriaRadioEngine />
      <OSBootLoader />
    </main>
  );
}
