import { useState } from 'react';
import { Activity, Bluetooth, AlertCircle, CheckCircle } from 'lucide-react';
import { useOBD } from '../hooks/useOBD';
import { getDTCInfo, getSeverityColor, getSeverityBg } from '../utils/obdParser';
import { Gauge } from './Gauge';

export function Dashboard() {
  const {
    isConnected,
    isConnecting,
    currentData,
    dtcs,
    connect,
    disconnect,
    scanDTCs,
  } = useOBD();

  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async () => {
    setIsScanning(true);
    await scanDTCs();
    setIsScanning(false);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
        <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Activity className="text-emerald-500" />
          AI Car Mechanic
        </h1>

        <div className="flex gap-4">
          {!isConnected ? (
            <button
              onClick={connect}
              disabled={isConnecting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50 flex items-center gap-2"
            >
              <Bluetooth size={20} />
              {isConnecting ? 'Connecting...' : 'Connect to OBD-II'}
            </button>
          ) : (
            <>
              <button
                onClick={disconnect}
                className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
              >
                <Bluetooth size={20} />
                Disconnect
              </button>
              <button
                onClick={handleScan}
                disabled={isScanning}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50"
              >
                {isScanning ? 'Scanning...' : 'Full Scan'}
              </button>
            </>
          )}
        </div>

        {isConnected && (
          <div className="mt-4 flex items-center gap-2 text-emerald-500">
            <CheckCircle size={20} />
            <span>Connected to OBD-II adapter</span>
          </div>
        )}
      </div>

      {/* Gauges */}
      {isConnected && currentData && (
        <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
          <h2 className="text-xl font-bold mb-6">Live Data</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Gauge
              value={currentData.rpm || 0}
              max={8000}
              label="Engine Speed"
              unit="RPM"
              color="#10b981"
            />
            <Gauge
              value={currentData.coolantTemp || 0}
              max={120}
              label="Coolant Temp"
              unit="°C"
              color={
                (currentData.coolantTemp || 0) > 100
                  ? '#ef4444'
                  : (currentData.coolantTemp || 0) > 90
                  ? '#f59e0b'
                  : '#10b981'
              }
            />
            <Gauge
              value={currentData.engineLoad || 0}
              max={100}
              label="Engine Load"
              unit="%"
              color="#3b82f6"
            />
            <Gauge
              value={currentData.throttlePosition || 0}
              max={100}
              label="Throttle"
              unit="%"
              color="#8b5cf6"
            />
          </div>
        </div>
      )}

      {/* DTCs */}
      {dtcs.length > 0 && (
        <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertCircle className="text-yellow-500" />
            Diagnostic Trouble Codes ({dtcs.length})
          </h2>
          <div className="space-y-3">
            {dtcs.map((code) => {
              const info = getDTCInfo(code);
              return (
                <div
                  key={code}
                  className={`p-4 rounded-lg border ${getSeverityBg(info.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className={`font-bold ${getSeverityColor(info.severity)}`}>
                        {info.code}
                      </h3>
                      <p className="text-slate-300 mt-1">{info.description}</p>
                    </div>
                    <span className={`text-xs uppercase font-semibold px-2 py-1 rounded ${getSeverityColor(info.severity)}`}>
                      {info.severity}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!isConnected && (
        <div className="bg-slate-900 rounded-lg p-8 border border-slate-800 text-center">
          <Bluetooth size={48} className="mx-auto mb-4 text-slate-600" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">
            Not Connected
          </h3>
          <p className="text-slate-500">
            Connect your OBD-II Bluetooth adapter to start monitoring your vehicle
          </p>
        </div>
      )}
    </div>
  );
}
