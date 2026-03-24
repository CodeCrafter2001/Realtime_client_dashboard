export const NotificationBell = ({ unreadCount }: { unreadCount: number }) => (
  <div style={{ position: 'relative', fontSize: 22 }}>
    🔔
    {unreadCount > 0 && (
      <span style={{ position: 'absolute', top: -8, right: -12, background: 'red', color: 'white', borderRadius: 12, padding: '2px 6px', fontSize: 12 }}>
        {unreadCount}
      </span>
    )}
  </div>
);
