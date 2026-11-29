// components/CalendarPicker.js
// Monthly calendar for date selection. Disables past and unavailable dates.

import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';
import { isDateAvailable } from '../data/mockAvailability';

const { width: SCREEN_W } = Dimensions.get('window');
// 32px section padding + 32px card padding = 64px total horizontal padding
const CELL = Math.floor((SCREEN_W - 64) / 7);

const DAYS  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

function toKey(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function buildGrid(year, month) {
  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function CalendarPicker({ selectedDate, onSelectDate }) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const grid     = useMemo(() => buildGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const todayKey = toKey(today.getFullYear(), today.getMonth(), today.getDate());

  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  function prevMonth() {
    if (!canGoPrev) return;
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  return (
    <View style={styles.container}>
      {/* Month header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.navBtn, !canGoPrev && styles.navBtnDim]}
          onPress={prevMonth}
          activeOpacity={canGoPrev ? 0.7 : 1}
        >
          <ChevronLeft size={20} color={canGoPrev ? Colors.textPrimary : Colors.border} />
        </TouchableOpacity>
        <Text style={styles.monthLabel}>{MONTHS[viewMonth]} {viewYear}</Text>
        <TouchableOpacity style={styles.navBtn} onPress={nextMonth} activeOpacity={0.7}>
          <ChevronRight size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Day-of-week row */}
      <View style={styles.weekRow}>
        {DAYS.map((d) => (
          <Text key={d} style={[styles.weekDay, d === 'Sun' && styles.weekDaySun]}>
            {d}
          </Text>
        ))}
      </View>

      {/* Grid */}
      <View style={styles.grid}>
        {grid.map((day, idx) => {
          if (!day) return <View key={`e${idx}`} style={styles.cell} />;

          const dateKey   = toKey(viewYear, viewMonth, day);
          const cellDate  = new Date(viewYear, viewMonth, day);
          const isPast    = cellDate < today;
          const isToday   = dateKey === todayKey;
          const isSelected = dateKey === selectedDate;
          const hasAvail  = !isPast && isDateAvailable(dateKey);
          const isDisabled = isPast || !hasAvail;

          return (
            <TouchableOpacity
              key={dateKey}
              style={[
                styles.cell,
                isSelected && styles.cellSelected,
                isToday && !isSelected && styles.cellToday,
              ]}
              onPress={() => !isDisabled && onSelectDate(dateKey)}
              activeOpacity={isDisabled ? 1 : 0.75}
              disabled={isDisabled}
            >
              <Text style={[
                styles.dayText,
                isDisabled  && styles.dayDisabled,
                isToday && !isSelected && styles.dayToday,
                isSelected  && styles.daySelected,
              ]}>
                {day}
              </Text>
              {/* availability dot */}
              {!isPast && !isSelected && (
                <View style={[styles.dot, hasAvail ? styles.dotGreen : styles.dotGrey]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Leg color={Colors.primary}      label="Available" />
        <Leg color={Colors.border}       label="Fully booked" />
        <Leg color={Colors.surfaceAlt}   label="Unavailable" />
      </View>
    </View>
  );
}

function Leg({ color, label }) {
  return (
    <View style={styles.legItem}>
      <View style={[styles.legDot, { backgroundColor: color }]} />
      <Text style={styles.legText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  navBtn: {
    width: 36, height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  navBtnDim: { opacity: 0.4 },
  monthLabel: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  weekDay: {
    width: CELL, textAlign: 'center',
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textSecondary,
    paddingVertical: 4,
  },
  weekDaySun: { color: Colors.error },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: CELL, height: CELL,
    alignItems: 'center', justifyContent: 'center',
  },
  cellSelected: { backgroundColor: Colors.primary, borderRadius: Radius.md },
  cellToday:    { borderWidth: 1.5, borderColor: Colors.primary, borderRadius: Radius.md },
  dayText: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightMedium,
    color: Colors.textPrimary,
  },
  dayDisabled: { color: Colors.border },
  dayToday:    { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  daySelected: { color: Colors.white,   fontWeight: Typography.fontWeightBold },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
  dotGreen: { backgroundColor: Colors.primary },
  dotGrey:  { backgroundColor: Colors.border  },
  legend: {
    flexDirection: 'row', justifyContent: 'center',
    gap: Spacing.lg, marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legDot:  { width: 8, height: 8, borderRadius: 4 },
  legText: { fontSize: Typography.fontSizeXS, color: Colors.textSecondary },
});
