import type { OBDData } from '../types/bluetooth';

// Standard OBD-II UUIDs for ELM327 Bluetooth adapters
const OBD_SERVICE_UUID = '0000fff0-0000-1000-8000-00805f9b34fb';
const OBD_CHARACTERISTIC_UUID = '0000fff1-0000-1000-8000-00805f9b34fb';

class BluetoothOBDService {
  private device: BluetoothDevice | null = null;
  private characteristic: BluetoothRemoteGATTCharacteristic | null = null;
  private listeners: ((data: OBDData) => void)[] = [];

  async connect(): Promise<boolean> {
    try {
      // Request Bluetooth device
      this.device = await navigator.bluetooth.requestDevice({
        filters: [
          { namePrefix: 'OBDII' },
          { namePrefix: 'OBD' },
          { namePrefix: 'Veepeak' },
          { namePrefix: 'ELM327' },
        ],
        optionalServices: [OBD_SERVICE_UUID]
      });

      if (!this.device.gatt) {
        throw new Error('GATT server not available');
      }

      // Connect to GATT server
      const server = await this.device.gatt.connect();

      // Get OBD service and characteristic
      const service = await server.getPrimaryService(OBD_SERVICE_UUID);
      this.characteristic = await service.getCharacteristic(OBD_CHARACTERISTIC_UUID);

      // Initialize ELM327
      await this.sendCommand('ATZ\r'); // Reset
      await this.delay(1000);
      await this.sendCommand('ATE0\r'); // Echo off
      await this.sendCommand('ATL0\r'); // Line feed off
      await this.sendCommand('ATS0\r'); // Spaces off
      await this.sendCommand('ATH1\r'); // Headers on
      await this.sendCommand('ATSP0\r'); // Auto protocol

      console.log('OBD-II adapter connected and initialized');
      return true;
    } catch (error) {
      console.error('Bluetooth connection error:', error);
      return false;
    }
  }

  disconnect(): void {
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.characteristic = null;
  }

  async sendCommand(command: string): Promise<string> {
    if (!this.characteristic) {
      throw new Error('Not connected to OBD device');
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(command);

    await this.characteristic.writeValue(data);
    await this.delay(100);

    const response = await this.characteristic.readValue();
    const decoder = new TextDecoder();
    return decoder.decode(response);
  }

  async readPID(pid: string): Promise<number | null> {
    try {
      const response = await this.sendCommand(`01${pid}\r`);
      return this.parsePIDResponse(pid, response);
    } catch (error) {
      console.error(`Error reading PID ${pid}:`, error);
      return null;
    }
  }

  async getDTCs(): Promise<string[]> {
    try {
      const response = await this.sendCommand('03\r');
      return this.parseDTCs(response);
    } catch (error) {
      console.error('Error reading DTCs:', error);
      return [];
    }
  }

  async clearDTCs(): Promise<boolean> {
    try {
      await this.sendCommand('04\r');
      return true;
    } catch (error) {
      console.error('Error clearing DTCs:', error);
      return false;
    }
  }

  private parsePIDResponse(pid: string, response: string): number | null {
    // Remove spaces and convert hex to decimal
    const cleaned = response.replace(/\s/g, '');
    const match = cleaned.match(/41[0-9A-F]{2}([0-9A-F]+)/i);

    if (!match) return null;

    const hexValue = match[1];
    const bytes = hexValue.match(/.{2}/g)?.map(b => parseInt(b, 16)) || [];

    // Parse based on PID
    switch (pid) {
      case '0C': // RPM
        return bytes.length >= 2 ? ((bytes[0] * 256 + bytes[1]) / 4) : null;
      case '0D': // Speed
        return bytes[0] || null;
      case '05': // Coolant temp
        return bytes[0] ? bytes[0] - 40 : null;
      case '04': // Engine load
        return bytes[0] ? (bytes[0] * 100 / 255) : null;
      case '11': // Throttle position
        return bytes[0] ? (bytes[0] * 100 / 255) : null;
      case '2F': // Fuel level
        return bytes[0] ? (bytes[0] * 100 / 255) : null;
      case '0F': // Intake air temp
        return bytes[0] ? bytes[0] - 40 : null;
      case '10': // MAF
        return bytes.length >= 2 ? ((bytes[0] * 256 + bytes[1]) / 100) : null;
      default:
        return null;
    }
  }

  private parseDTCs(response: string): string[] {
    const dtcs: string[] = [];
    const cleaned = response.replace(/\s/g, '');
    const matches = cleaned.match(/[0-9A-F]{4}/gi) || [];

    for (const code of matches) {
      if (code === '0000') continue;

      const firstChar = parseInt(code[0], 16);
      const prefix = ['P', 'C', 'B', 'U'][Math.floor(firstChar / 4)];
      const dtc = prefix + code.substring(1);
      dtcs.push(dtc);
    }

    return dtcs;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  isConnected(): boolean {
    return this.device?.gatt?.connected || false;
  }

  subscribe(callback: (data: OBDData) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  async startMonitoring(): Promise<void> {
    if (!this.isConnected()) return;

    const monitorLoop = async () => {
      while (this.isConnected()) {
        const data: OBDData = {
          rpm: (await this.readPID('0C')) ?? undefined,
          speed: (await this.readPID('0D')) ?? undefined,
          coolantTemp: (await this.readPID('05')) ?? undefined,
          engineLoad: (await this.readPID('04')) ?? undefined,
          throttlePosition: (await this.readPID('11')) ?? undefined,
          fuelLevel: (await this.readPID('2F')) ?? undefined,
          intakeTemp: (await this.readPID('0F')) ?? undefined,
          maf: (await this.readPID('10')) ?? undefined,
          timestamp: Date.now(),
        };

        this.listeners.forEach(listener => listener(data));
        await this.delay(1000);
      }
    };

    monitorLoop();
  }
}

export const bluetoothOBD = new BluetoothOBDService();
