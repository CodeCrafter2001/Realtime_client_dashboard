import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api/client';
import { NotificationBell } from '../components/NotificationBell';
import { TaskList } from '../components/TaskList';
import { useAuth } from '../contexts/AuthContext';
import { Task } from '../types';

const socket = io('http://localhost:4000', { autoConnect: true });

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [dashboard, setDashboard] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activity, setActivity] = useState<any[]>([]);

  const rooms = useMemo(() => {
    if (!user) return [];
    const base = [`role:${user.role}`, `user:${user.id}`];
    tasks.forEach((t) => base.push(`project:${t.project.id}`));
    return [...new Set(base)];
  }, [user, tasks]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [dashRes, taskRes, noteRes, activityRes] = await Promise.all([
        api.get('/tasks/meta/dashboard'),
        api.get(`/tasks${window.location.search}`),
        api.get('/tasks/meta/notifications'),
        api.get('/activity/missed')
      ]);
      setDashboard(dashRes.data);
      setTasks(taskRes.data);
      setNotifications(noteRes.data.items);
      setUnreadCount(noteRes.data.unreadCount);
      setActivity(activityRes.data);
    })();
  }, [user]);

  useEffect(() => {
    if (!user || rooms.length === 0) return;
    socket.emit('join', rooms);
    socket.on('notification:new', (n) => {
      setNotifications((prev) => [n, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });
    socket.on('activity:new', (event) => setActivity((prev) => [event, ...prev].slice(0, 20)));
    return () => {
      socket.off('notification:new');
      socket.off('activity:new');
    };
  }, [user, rooms]);

  const onStatusChange = async (taskId: string, status: string) => {
    await api.patch(`/tasks/${taskId}/status`, { status });
    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, status: status as any } : task)));
  };

  if (!user) return null;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>{user.role} Dashboard</h2>
          <p>{user.name}</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <NotificationBell unreadCount={unreadCount} />
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 8 }}>{JSON.stringify(dashboard, null, 2)}</pre>
      <h3>Tasks</h3>
      <TaskList tasks={tasks} onStatusChange={onStatusChange} />
      <h3>Live Activity Feed / Missed Events</h3>
      <div>
        {activity.map((item) => (
          <div key={item.id} style={{ padding: 10, borderBottom: '1px solid #eee' }}>{item.message}</div>
        ))}
      </div>
      <h3>Notifications</h3>
      {notifications.map((n) => (
        <div key={n.id} style={{ padding: 10, borderBottom: '1px solid #eee' }}>{n.title} - {n.body}</div>
      ))}
    </div>
  );
}
