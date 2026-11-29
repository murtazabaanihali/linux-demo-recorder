import { ShortcutsProvider } from "../../contexts/ShortcutsContext";
import { ShortcutsConfigDialog } from "./ShortcutsConfigDialog";
import VideoEditor from "./VideoEditor";

export default function EditorWindow() {
	return (
		<ShortcutsProvider>
			<VideoEditor />
			<ShortcutsConfigDialog />
		</ShortcutsProvider>
	);
}
