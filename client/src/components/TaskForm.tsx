import { useState } from 'react';
import axios from 'axios';

const TaskForm = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');

  const handleCreate = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/tasks/create', { title, description }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage('Task created successfully');
      setTitle('');
      setDescription('');
    } catch (err) {
      setMessage(err+':Creation failed');
    }
  };

  return (
    <div>
      <h3>Create Task</h3>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
      <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
      <button onClick={handleCreate}>Create</button>
      {message && <p>{message}</p>}
    </div>
  );
};

export default TaskForm;
