'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { scoreTrend } from '@/lib/demo-data';

export function ScoreTrendChart() {
  return <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={scoreTrend} margin={{ top: 10, right: 6, left: -18, bottom: 0 }}><defs><linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3B82F6" stopOpacity={.25} /><stop offset="100%" stopColor="#3B82F6" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#edf1f6" vertical={false} /><XAxis dataKey="period" tickLine={false} axisLine={false} tick={{ fill: '#8290a6', fontSize: 10 }} /><YAxis domain={[3.4, 4.5]} tickLine={false} axisLine={false} tick={{ fill: '#8290a6', fontSize: 10 }} tickFormatter={(value) => value.toFixed(1)} /><Tooltip contentStyle={{ border: '1px solid #dbe3ef', borderRadius: 6, boxShadow: '0 8px 18px rgba(23,32,51,.08)', fontSize: 12 }} formatter={(value: number) => [`${value.toFixed(2)} / 5`, 'Average score']} /><Area type="monotone" dataKey="score" stroke="#1E40AF" strokeWidth={2} fill="url(#scoreFill)" dot={{ r: 3, fill: '#fff', stroke: '#1E40AF', strokeWidth: 2 }} activeDot={{ r: 5 }} /></AreaChart></ResponsiveContainer></div>;
}
