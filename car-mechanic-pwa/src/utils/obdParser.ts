import type { DiagnosticTroubleCode } from '../types/bluetooth';

// DTC code database with descriptions
export const DTC_DATABASE: Record<string, { description: string; severity: 'critical' | 'warning' | 'info' }> = {
  // P0xxx - Powertrain codes
  'P0100': { description: 'Mass Air Flow Circuit Malfunction', severity: 'warning' },
  'P0101': { description: 'Mass Air Flow Circuit Range/Performance', severity: 'warning' },
  'P0171': { description: 'System Too Lean (Bank 1)', severity: 'warning' },
  'P0172': { description: 'System Too Rich (Bank 1)', severity: 'warning' },
  'P0300': { description: 'Random/Multiple Cylinder Misfire Detected', severity: 'critical' },
  'P0301': { description: 'Cylinder 1 Misfire Detected', severity: 'critical' },
  'P0302': { description: 'Cylinder 2 Misfire Detected', severity: 'critical' },
  'P0303': { description: 'Cylinder 3 Misfire Detected', severity: 'critical' },
  'P0304': { description: 'Cylinder 4 Misfire Detected', severity: 'critical' },
  'P0420': { description: 'Catalyst System Efficiency Below Threshold (Bank 1)', severity: 'warning' },
  'P0430': { description: 'Catalyst System Efficiency Below Threshold (Bank 2)', severity: 'warning' },
  'P0440': { description: 'Evaporative Emission Control System Malfunction', severity: 'info' },
  'P0442': { description: 'Evaporative Emission Control System Leak Detected (Small Leak)', severity: 'info' },
  'P0455': { description: 'Evaporative Emission Control System Leak Detected (Large Leak)', severity: 'warning' },

  // Common transmission codes
  'P0700': { description: 'Transmission Control System Malfunction', severity: 'critical' },
  'P0705': { description: 'Transmission Range Sensor Circuit Malfunction', severity: 'warning' },
  'P0715': { description: 'Input/Turbine Speed Sensor Circuit Malfunction', severity: 'warning' },
  'P0720': { description: 'Output Speed Sensor Circuit Malfunction', severity: 'warning' },

  // Oxygen sensor codes
  'P0130': { description: 'O2 Sensor Circuit Malfunction (Bank 1, Sensor 1)', severity: 'warning' },
  'P0131': { description: 'O2 Sensor Circuit Low Voltage (Bank 1, Sensor 1)', severity: 'warning' },
  'P0132': { description: 'O2 Sensor Circuit High Voltage (Bank 1, Sensor 1)', severity: 'warning' },
  'P0133': { description: 'O2 Sensor Circuit Slow Response (Bank 1, Sensor 1)', severity: 'info' },

  // Common engine codes
  'P0401': { description: 'Exhaust Gas Recirculation Flow Insufficient', severity: 'warning' },
  'P0402': { description: 'Exhaust Gas Recirculation Flow Excessive', severity: 'warning' },
  'P0500': { description: 'Vehicle Speed Sensor Malfunction', severity: 'warning' },
  'P0562': { description: 'System Voltage Low', severity: 'critical' },
  'P0563': { description: 'System Voltage High', severity: 'critical' },
};

export function getDTCInfo(code: string): DiagnosticTroubleCode {
  const info = DTC_DATABASE[code];
  return {
    code,
    description: info?.description || 'Unknown DTC Code',
    severity: info?.severity || 'info',
  };
}

export function formatRPM(rpm: number | null): string {
  return rpm !== null ? `${Math.round(rpm)} RPM` : 'N/A';
}

export function formatSpeed(speed: number | null): string {
  return speed !== null ? `${speed} km/h` : 'N/A';
}

export function formatTemp(temp: number | null): string {
  if (temp === null) return 'N/A';
  const fahrenheit = Math.round(temp * 9/5 + 32);
  return `${Math.round(temp)}°C (${fahrenheit}°F)`;
}

export function formatPercent(value: number | null): string {
  return value !== null ? `${Math.round(value)}%` : 'N/A';
}

export function formatMAF(maf: number | null): string {
  return maf !== null ? `${maf.toFixed(2)} g/s` : 'N/A';
}

export function getSeverityColor(severity: 'critical' | 'warning' | 'info'): string {
  switch (severity) {
    case 'critical':
      return 'text-red-500';
    case 'warning':
      return 'text-yellow-500';
    case 'info':
      return 'text-blue-500';
  }
}

export function getSeverityBg(severity: 'critical' | 'warning' | 'info'): string {
  switch (severity) {
    case 'critical':
      return 'bg-red-500/10 border-red-500/20';
    case 'warning':
      return 'bg-yellow-500/10 border-yellow-500/20';
    case 'info':
      return 'bg-blue-500/10 border-blue-500/20';
  }
}
