// Web Bluetooth API types for OBD-II
declare global {
  interface Navigator {
    bluetooth: Bluetooth;
  }

  interface Bluetooth {
    requestDevice(options: RequestDeviceOptions): Promise<BluetoothDevice>;
  }

  interface RequestDeviceOptions {
    filters?: BluetoothLEScanFilter[];
    optionalServices?: string[];
  }

  interface BluetoothLEScanFilter {
    namePrefix?: string;
    name?: string;
    services?: string[];
  }

  interface BluetoothDevice {
    id: string;
    name?: string;
    gatt?: BluetoothRemoteGATTServer;
  }

  interface BluetoothRemoteGATTServer {
    connected: boolean;
    connect(): Promise<BluetoothRemoteGATTServer>;
    disconnect(): void;
    getPrimaryService(service: string): Promise<BluetoothRemoteGATTService>;
  }

  interface BluetoothRemoteGATTService {
    getCharacteristic(characteristic: string): Promise<BluetoothRemoteGATTCharacteristic>;
  }

  interface BluetoothRemoteGATTCharacteristic {
    writeValue(value: BufferSource): Promise<void>;
    readValue(): Promise<DataView>;
    startNotifications(): Promise<BluetoothRemoteGATTCharacteristic>;
    addEventListener(type: string, listener: (event: any) => void): void;
  }
}

export interface OBDData {
  rpm?: number;
  speed?: number;
  coolantTemp?: number;
  engineLoad?: number;
  throttlePosition?: number;
  fuelLevel?: number;
  intakeTemp?: number;
  maf?: number;
  dtcs?: string[];
  timestamp: number;
}

export interface DiagnosticTroubleCode {
  code: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
}
