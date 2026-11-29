// app/(tabs)/notifications.js
import { Bell } from 'lucide-react-native';
import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function NotificationsScreen() {
  return (
    <PlaceholderScreen
      title="Notifications"
      subtitle="Delivery alerts, slot confirmations and status updates will appear here."
      icon={Bell}
    />
  );
}
