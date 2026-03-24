import { Task } from '../types';

export const TaskList = ({ tasks, onStatusChange }: { tasks: Task[]; onStatusChange: (id: string, status: string) => void }) => {
  return (
    <div>
      {tasks.map((task) => (
        <div key={task.id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 10, borderRadius: 8 }}>
          <h4>{task.title}</h4>
          <p>{task.description}</p>
          <p><strong>Project:</strong> {task.project.name}</p>
          <p><strong>Status:</strong> {task.status} | <strong>Priority:</strong> {task.priority}</p>
          <p><strong>Due:</strong> {new Date(task.dueDate).toLocaleDateString()}</p>
          <select value={task.status} onChange={(e) => onStatusChange(task.id, e.target.value)}>
            <option value="TODO">TODO</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="DONE">DONE</option>
            <option value="OVERDUE">OVERDUE</option>
          </select>
        </div>
      ))}
    </div>
  );
};
