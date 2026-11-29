// components/StatusBadge.js
// Coloured pill badge for parcel status.

import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

const STATUS_MAP = {
  'Out for Delivery': { bg: Colors.primaryLight,  text: Colors.primaryDark  },
  'In Transit':       { bg: Colors.warningLight,  text: Colors.warning      },
  'Delivered':        { bg: Colors.primaryLight,  text: Colors.primaryDark  },
  'Pending Slot':     { bg: Colors.surfaceAlt,    text: Colors.textSecondary},
};

export default function StatusBadge({ status, size = 'md' }) {
  const style = STATUS_MAP[status] || STATUS_MAP['Pending Slot'];
  const isLg  = size === 'lg';

  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.text, { color: style.text }, isLg && styles.textLg]}>
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radius.full,
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
  },
  textLg: {
    fontSize: Typography.fontSizeSM,
  },
});
