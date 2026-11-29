// app/(tabs)/track.js
import { MapPin } from 'lucide-react-native';
import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function TrackScreen() {
  return (
    <PlaceholderScreen
      title="Track"
      subtitle="Enter a tracking number or select a parcel to see live delivery updates."
      icon={MapPin}
    />
  );
}
