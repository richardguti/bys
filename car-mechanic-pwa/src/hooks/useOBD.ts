import { useState, useEffect, useCallback } from 'react';
import { bluetoothOBD } from '../services/bluetooth';
import type { OBDData } from '../types/bluetooth';

export function useOBD() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentData, setCurrentData] = useState<OBDData | null>(null);
  const [dtcs, setDtcs] = useState<string[]>([]);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      const success = await bluetoothOBD.connect();
      setIsConnected(success);
      if (success) {
        // Start monitoring
        bluetoothOBD.startMonitoring();
      }
    } catch (error) {
      console.error('Connection error:', error);
      setIsConnected(false);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    bluetoothOBD.disconnect();
    setIsConnected(false);
    setCurrentData(null);
  }, []);

  const scanDTCs = useCallback(async () => {
    try {
      const codes = await bluetoothOBD.getDTCs();
      setDtcs(codes);
      return codes;
    } catch (error) {
      console.error('Error scanning DTCs:', error);
      return [];
    }
  }, []);

  const clearDTCs = useCallback(async () => {
    try {
      const success = await bluetoothOBD.clearDTCs();
      if (success) {
        setDtcs([]);
      }
      return success;
    } catch (error) {
      console.error('Error clearing DTCs:', error);
      return false;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = bluetoothOBD.subscribe((data) => {
      setCurrentData(data);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    setIsConnected(bluetoothOBD.isConnected());
  }, []);

  return {
    isConnected,
    isConnecting,
    currentData,
    dtcs,
    connect,
    disconnect,
    scanDTCs,
    clearDTCs,
  };
}
