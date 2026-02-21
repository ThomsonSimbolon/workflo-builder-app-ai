'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store/store';
import { getSocket, connectSocket } from '@/lib/socket';
import {
  Activity,
  Zap,
  AlertTriangle,
  Clock,
  Server,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface LiveStats {
  throughput: number;
  activeExecutions: number;
  errorRate: number;
  avgLatency: number;
  timestamp: string;
}

interface ExecutionEvent {
  id: string;
  executionId: string;
  type: string;
  data: any;
  timestamp: string;
}

export default function RealtimePage() {
  const { token } = useSelector((state: RootState) => state.auth);
  const [connected, setConnected] = useState(false);
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null);
  const [chartData, setChartData] = useState<{ time: string; throughput: number; errorRate: number }[]>([]);
  const [executionEvents, setExecutionEvents] = useState<ExecutionEvent[]>([]);
  const socketRef = useRef<any>(null);

  const addChartPoint = useCallback((stats: LiveStats) => {
    const time = new Date(stats.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setChartData(prev => {
      const newData = [...prev, { time, throughput: stats.throughput, errorRate: stats.errorRate }];
      return newData.slice(-20); // Keep last 20 points
    });
  }, []);

  useEffect(() => {
    if (!token) return;

    const socket = getSocket(token);
    socketRef.current = socket;

    if (socket) {
      connectSocket();

      socket.on('connect', () => {
        setConnected(true);
      });

      socket.on('disconnect', () => {
        setConnected(false);
      });

      socket.on('admin:stats', (stats: LiveStats) => {
        setLiveStats(stats);
        addChartPoint(stats);
      });

      socket.on('admin:execution-event', (event: ExecutionEvent) => {
        setExecutionEvents(prev => [event, ...prev].slice(0, 50));
      });

      socket.on('admin:recent-events', (events: ExecutionEvent[]) => {
        setExecutionEvents(events);
      });
    }

    return () => {
      if (socket) {
        socket.off('admin:stats');
        socket.off('admin:execution-event');
        socket.off('admin:recent-events');
      }
    };
  }, [token, addChartPoint]);

  const getEventColor = (type: string) => {
    if (type.includes('complete')) return 'text-green-400';
    if (type.includes('failed') || type.includes('error')) return 'text-red-400';
    if (type.includes('start')) return 'text-blue-400';
    return 'text-gray-400';
  };

  const getEventBadge = (type: string) => {
    if (type.includes('complete')) return 'bg-green-500/20 text-green-400 border-green-500/30';
    if (type.includes('failed') || type.includes('error')) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (type.includes('start')) return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Real-time Monitoring</h1>
          <p className="text-gray-400 mt-1">Live system performance and execution data</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
          connected
            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
            : 'bg-red-500/20 text-red-400 border border-red-500/30'
        }`}>
          {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
          {connected ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      {/* Live Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Zap size={18} className="text-blue-400" />
            </div>
            <span className="text-gray-400 text-sm">Throughput</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {liveStats ? `${liveStats.throughput}/hr` : '—'}
          </p>
        </div>

        <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Activity size={18} className="text-green-400" />
            </div>
            <span className="text-gray-400 text-sm">Active Executions</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {liveStats ? liveStats.activeExecutions : '—'}
          </p>
        </div>

        <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <AlertTriangle size={18} className="text-red-400" />
            </div>
            <span className="text-gray-400 text-sm">Error Rate</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {liveStats ? `${liveStats.errorRate}%` : '—'}
          </p>
        </div>

        <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Clock size={18} className="text-purple-400" />
            </div>
            <span className="text-gray-400 text-sm">Avg Latency</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {liveStats ? `${liveStats.avgLatency}ms` : '—'}
          </p>
        </div>
      </div>

      {/* Traffic Chart */}
      <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Traffic Volume</h2>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2e2e3e" />
              <XAxis dataKey="time" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid #2e2e3e', borderRadius: '8px' }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Line type="monotone" dataKey="throughput" stroke="#3b82f6" strokeWidth={2} dot={false} name="Throughput/hr" />
              <Line type="monotone" dataKey="errorRate" stroke="#ef4444" strokeWidth={2} dot={false} name="Error Rate %" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-gray-500">
            <div className="text-center">
              <Server size={40} className="mx-auto mb-3 opacity-50" />
              <p>Waiting for data...</p>
              <p className="text-sm mt-1">Chart will populate as stats arrive</p>
            </div>
          </div>
        )}
      </div>

      {/* Live Execution Stream */}
      <div className="bg-[#1e1e2e] border border-[#2e2e3e] rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Execution Stream</h2>
        {executionEvents.length > 0 ? (
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {executionEvents.map((event) => (
              <div key={event.id} className="flex items-center justify-between px-4 py-3 bg-[#16161e] rounded-lg border border-[#2e2e3e]">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 text-xs font-mono rounded border ${getEventBadge(event.type)}`}>
                    {event.type}
                  </span>
                  <span className="text-gray-300 text-sm font-mono">
                    {event.executionId?.substring(0, 8)}...
                  </span>
                </div>
                <span className="text-gray-500 text-xs">
                  {new Date(event.timestamp).toLocaleTimeString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-[200px] text-gray-500">
            <div className="text-center">
              <Activity size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">No execution events yet</p>
              <p className="text-xs mt-1">Events will appear here in real-time</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
