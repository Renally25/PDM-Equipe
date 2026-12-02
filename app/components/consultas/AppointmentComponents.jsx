import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import styles from "../../styles/consultasStyles";
import {
    eventTime,
    eventTitle,
    formatAppointment,
} from "../../utils/consultasUtils";

export function AppointmentCard({ appointment }) {
  return (
    <View style={styles.cartaoConsulta}>
      <Text style={styles.rotuloConsulta}>Próxima consulta</Text>
      <Text style={styles.valorConsulta}>
        {appointment
          ? formatAppointment(appointment.event, appointment.date)
          : "Nenhuma consulta agendada"}
      </Text>
    </View>
  );
}

export function EventCard({ event, onCancel, cancellationInProgress }) {
  const time = eventTime(event);
  return (
    <View style={styles.eventCard}>
      <View style={styles.eventIcon}>
        <Ionicons
          name="calendar-outline"
          size={22}
          color={styles.colors.darkGreen}
        />
      </View>
      <View style={styles.eventDetails}>
        <Text style={styles.eventTitle}>{eventTitle(event)}</Text>
        {time && <Text style={styles.eventTime}>{time}</Text>}
      </View>
      {event.status === "agendada" && onCancel && (
        <TouchableOpacity
          style={styles.eventCancelButton}
          onPress={onCancel}
          disabled={cancellationInProgress}
          accessibilityRole="button"
          accessibilityLabel="Cancelar consulta"
        >
          <Ionicons
            name="close-circle-outline"
            size={18}
            color={styles.colors.darkGreen}
          />
          <Text style={styles.eventCancelButtonText}>Cancelar</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export function SelectionButton({ label, selected, onPress, disabled = false }) {
  return (
    <TouchableOpacity
      style={[
        styles.selectionButton,
        selected && styles.selectionButtonSelected,
        disabled && styles.selectionButtonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.selectionButtonText,
          selected && styles.selectionButtonTextSelected,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
