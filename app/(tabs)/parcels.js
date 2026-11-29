// app/(tabs)/parcels.js
import { Package } from 'lucide-react-native';
import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function ParcelsScreen() {
  return (
    <PlaceholderScreen
      title="My Parcels"
      subtitle="All your incoming and past parcels will appear here."
      icon={Package}
    />
  );
}
