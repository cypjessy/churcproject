
'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Users, UserCheck, Calendar, Home, UserPlus, CalendarPlus } from 'lucide-react';

// Mock Data - replace with your actual data fetching
const totalMembers = 1250;
const newVisits = 28;
const upcomingEvents = 5;
const homeChurches = 15;

const membershipData = [
  { name: 'April', 'New Members': 12 },
  { name: 'May', 'New Members': 19 },
  { name: 'June', 'New Members': 15 },
  { name: 'July', 'New Members': 25 },
  { name: 'August', 'New Members': 22 },
  { name: 'September', 'New Members': 30 },
  { name: 'October', 'New Members': 28 },
];

const recentActivity = [
  { icon: UserPlus, text: "New member signup: John Doe", time: "2 hours ago", color: "blue" },
  { icon: CalendarPlus, text: '"Youth Conference" event created', time: "5 hours ago", color: "green" },
  { icon: UserCheck, text: "Jane Smith planned a visit for Sunday", time: "1 day ago", color: "orange" },
];

const iconColorClasses = {
    orange: 'bg-orange-100 dark:bg-orange-500/20 text-orange-500 dark:text-orange-400',
    blue: 'bg-blue-100 dark:bg-blue-500/20 text-blue-500 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-500/20 text-green-500 dark:text-green-400',
    purple: 'bg-purple-100 dark:bg-purple-500/20 text-purple-500 dark:text-purple-400'
}

function StatCard({ title, value, icon: Icon, color = 'orange' }: { title: string, value: string | number, icon: React.ElementType, color?: keyof typeof iconColorClasses }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
        </div>
        <div className={`${iconColorClasses[color]} p-3 rounded-full`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Members" value={totalMembers} icon={Users} color="orange" />
        <StatCard title="New Visits Planned" value={newVisits} icon={UserCheck} color="blue" />
        <StatCard title="Upcoming Events" value={upcomingEvents} icon={Calendar} color="green" />
        <StatCard title="Home Churches" value={homeChurches} icon={Home} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-white">Membership Growth</h3>
          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={membershipData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 200, 200, 0.2)" />
                <XAxis dataKey="name" tick={{ fill: '#a0aec0' }} />
                <YAxis tick={{ fill: '#a0aec0' }} />
                <Tooltip 
                    contentStyle={{ 
                        backgroundColor: '#2d3748', 
                        borderColor: '#4a5568',
                        color: '#ffffff'
                    }}
                    itemStyle={{ color: '#f6ad55' }}
                />
                <Line type="monotone" dataKey="New Members" stroke="#f6ad55" strokeWidth={2} fill="rgba(246, 173, 85, 0.2)" dot={{ r: 4 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-white">Recent Activity</h3>
          <ul className="mt-4 space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <li key={index} className="flex items-center">
                  <div className={`${iconColorClasses[activity.color as keyof typeof iconColorClasses]} p-2 rounded-full mr-4`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{activity.text}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
