import UploadAttachment from './UploadAttachment';
import TaskForm from './TaskForm';
const Dashboard = () => {
  return (
    <div>
      <h2>Welcome to Dashboard</h2>
      <UploadAttachment taskId="your-task-id-here" /> {/* Replace with actual task ID */}
      <TaskForm />
    </div>
  );
};

export default Dashboard;
