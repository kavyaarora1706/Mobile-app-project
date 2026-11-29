// components/DeliveryTimeline.js
// Visual 6-stage delivery timeline. Completed stages are emerald, pending are grey.

import { View, Text, StyleSheet } from 'react-native';
import {
  CheckCircle,
  Circle,
  Package,
  Truck,
  Warehouse,
  Navigation,
  MapPin,
  Home,
} from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

// Icon for each stage
const STAGE_ICONS = {
  'Order Confirmed': Package,
  'Picked Up':       Truck,
  'Sorting Facility':Warehouse,
  'In Transit':      Navigation,
  'Out for Delivery':MapPin,
  'Delivered':       Home,
};

function TimelineStep({ step, isLast, index }) {
  const { stage, completed, timestamp, location, description } = step;
  const StageIcon = STAGE_ICONS[stage] || Circle;

  return (
    <View style={styles.stepRow}>
      {/* Left column: icon + connecting line */}
      <View style={styles.leftCol}>
        <View style={[styles.iconCircle, completed ? styles.iconCircleComplete : styles.iconCirclePending]}>
          {completed ? (
            <CheckCircle size={18} color={Colors.white} fill={Colors.primary} />
          ) : (
            <StageIcon size={16} color={Colors.textMuted} />
          )}
        </View>
        {!isLast && (
          <View style={[styles.connector, completed ? styles.connectorComplete : styles.connectorPending]} />
        )}
      </View>

      {/* Right column: text */}
      <View style={[styles.content, !isLast && styles.contentSpaced]}>
        <Text style={[styles.stageName, completed ? styles.stageNameComplete : styles.stageNamePending]}>
          {stage}
        </Text>
        {completed && timestamp ? (
          <Text style={styles.timestamp}>{timestamp}</Text>
        ) : null}
        {completed && location ? (
          <Text style={styles.location}>{location}</Text>
        ) : (
          <Text style={styles.pending}>Pending</Text>
        )}
      </View>
    </View>
  );
}

export default function DeliveryTimeline({ timeline }) {
  if (!timeline || timeline.length === 0) return null;

  return (
    <View style={styles.container}>
      {timeline.map((step, index) => (
        <TimelineStep
          key={step.stage}
          step={step}
          index={index}
          isLast={index === timeline.length - 1}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.xs,
  },

  stepRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },

  // ── Left column ────────────────────────────────────────────────────────────
  leftCol: {
    alignItems: 'center',
    width: 36,
    flexShrink: 0,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  iconCircleComplete: {
    backgroundColor: Colors.primary,
  },
  iconCirclePending: {
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 20,
    marginVertical: 2,
    borderRadius: Radius.full,
  },
  connectorComplete: {
    backgroundColor: Colors.primary,
  },
  connectorPending: {
    backgroundColor: Colors.border,
  },

  // ── Right column ───────────────────────────────────────────────────────────
  content: {
    flex: 1,
    paddingTop: Spacing.xs,
  },
  contentSpaced: {
    paddingBottom: Spacing.lg,
  },
  stageName: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    marginBottom: 2,
  },
  stageNameComplete: {
    color: Colors.textPrimary,
  },
  stageNamePending: {
    color: Colors.textMuted,
  },
  timestamp: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightRegular,
    marginBottom: 2,
  },
  location: {
    fontSize: Typography.fontSizeXS,
    color: Colors.primary,
    fontWeight: Typography.fontWeightMedium,
  },
  pending: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightRegular,
  },
});
