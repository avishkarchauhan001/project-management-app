import { useState } from 'react';
import axios from 'axios';

const RoleManager = ({ projectId }: { projectId: string }) => {
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState('MEMBER');
  const [message, setMessage] = useState('');

  const handleAssign = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/projects/${projectId}/roles`, { userId, role }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage('Role assigned');
    } catch (err) {
      setMessage(err+':Failed');
    }
  };

  return (
    <div>
      <h3>Assign Role</h3>
      <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="User ID" />
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="MEMBER">Member</option>
        <option value="MANAGER">Manager</option>
      </select>
      <button onClick={handleAssign}>Assign</button>
      {message && <p>{message}</p>}
    </div>
  );
};

export default RoleManager;
